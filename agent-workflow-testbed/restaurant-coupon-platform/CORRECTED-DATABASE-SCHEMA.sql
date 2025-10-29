-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create custom enum for user roles
CREATE TYPE user_role AS ENUM ('owner', 'admin', 'staff');

-- Create custom enum for restaurant status
CREATE TYPE restaurant_status AS ENUM ('active', 'inactive', 'suspended');

-- Create custom enum for plan status
CREATE TYPE plan_status AS ENUM ('active', 'inactive');

-- Plans table (FIXED: removed the CHECK constraint on max_coupons)
CREATE TABLE plans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL CHECK (price >= 0),
  max_coupons INTEGER, -- Removed CHECK constraint to allow -1 for unlimited
  features JSONB NOT NULL DEFAULT '{}',
  stripe_price_id VARCHAR(255) UNIQUE,
  billing_interval VARCHAR(20) DEFAULT 'month' CHECK (billing_interval IN ('month', 'year')),
  status plan_status DEFAULT 'active',
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  is_popular BOOLEAN DEFAULT false
);

-- Insert default plans (FIXED: using -1 for unlimited)
INSERT INTO plans (name, description, price, max_coupons, features, stripe_price_id, sort_order, is_popular) VALUES
(
  'Starter',
  'Perfect for small restaurants just getting started with digital coupons',
  49.00,
  100,
  '{
    "qr_codes": true,
    "basic_analytics": true,
    "email_support": true,
    "mobile_scanning": true,
    "coupon_tracking": true
  }',
  'price_starter_monthly',
  1,
  false
),
(
  'Professional',
  'Ideal for growing restaurants with multiple locations',
  99.00,
  500,
  '{
    "qr_codes": true,
    "advanced_analytics": true,
    "priority_support": true,
    "custom_branding": true,
    "mobile_scanning": true,
    "coupon_tracking": true,
    "multi_location": true,
    "export_data": true
  }',
  'price_professional_monthly',
  2,
  true
),
(
  'Unlimited',
  'Everything you need for large restaurant chains and enterprises',
  199.00,
  -1, -- Now this will work!
  '{
    "qr_codes": true,
    "advanced_analytics": true,
    "priority_support": true,
    "custom_branding": true,
    "mobile_scanning": true,
    "coupon_tracking": true,
    "multi_location": true,
    "export_data": true,
    "api_access": true,
    "white_label": true,
    "dedicated_support": true
  }',
  'price_unlimited_monthly',
  3,
  false
);

-- Restaurants table
CREATE TABLE restaurants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(20),
  website VARCHAR(255),
  address TEXT,
  city VARCHAR(100),
  state VARCHAR(50),
  zip_code VARCHAR(20),
  country VARCHAR(50),
  logo_url TEXT,
  description TEXT,
  google_id VARCHAR(255) UNIQUE,
  plan_id UUID REFERENCES plans(id),
  stripe_customer_id VARCHAR(255) UNIQUE,
  status restaurant_status DEFAULT 'active',
  settings JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  trial_ends_at TIMESTAMP WITH TIME ZONE,
  subscription_cancelled_at TIMESTAMP WITH TIME ZONE
);

-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  avatar_url TEXT,
  google_id VARCHAR(255) UNIQUE,
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
  role user_role DEFAULT 'owner',
  is_active BOOLEAN DEFAULT true,
  last_login TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_restaurants_email ON restaurants(email);
CREATE INDEX idx_restaurants_slug ON restaurants(slug);
CREATE INDEX idx_restaurants_status ON restaurants(status);
CREATE INDEX idx_restaurants_plan_id ON restaurants(plan_id);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_google_id ON users(google_id);
CREATE INDEX idx_users_restaurant_id ON users(restaurant_id);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_plans_status ON plans(status);
CREATE INDEX idx_plans_sort_order ON plans(sort_order);

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_restaurants_updated_at BEFORE UPDATE ON restaurants
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security (RLS) policies
ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE plans ENABLE ROW LEVEL SECURITY;

-- Policies for plans table (public read access)
CREATE POLICY "Plans are viewable by everyone" ON plans
    FOR SELECT USING (status = 'active');

-- Policies for restaurants table
CREATE POLICY "Restaurant owners can view their own restaurant" ON restaurants
    FOR SELECT USING (
        auth.uid() IN (
            SELECT id FROM users WHERE restaurant_id = restaurants.id
        )
    );

CREATE POLICY "Restaurant owners can update their own restaurant" ON restaurants
    FOR UPDATE USING (
        auth.uid() IN (
            SELECT id FROM users WHERE restaurant_id = restaurants.id AND role = 'owner'
        )
    );

-- Policies for users table
CREATE POLICY "Users can view their own user data" ON users
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Restaurant owners can view their team" ON users
    FOR SELECT USING (
        auth.uid() IN (
            SELECT id FROM users WHERE restaurant_id = users.restaurant_id AND role = 'owner'
        )
    );

CREATE POLICY "Users can update their own profile" ON users
    FOR UPDATE USING (auth.uid() = id);