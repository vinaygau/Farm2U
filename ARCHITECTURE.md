# Farm2U Platform - System Architecture & Design Document

## 1. Executive Summary
Farm2U is a direct-to-consumer (D2C) farm products marketplace that eliminates middlemen and connects farmers directly with customers, restaurants, hotels, grocery stores, and bulk buyers. The platform enables farmers to maximize profits while providing fresh, affordable products to diverse user segments.

---

## 2. User Roles & Personas

### 2.1 Farmer
- **Goal**: Sell farm products directly without middlemen
- **Key Actions**: Register, list products, manage inventory, view orders, track payments
- **Needs**: Simple product listing, inventory management, farmer verification, timely payouts

### 2.2 Customer (Retail)
- **Goal**: Purchase fresh farm products at affordable prices
- **Key Actions**: Browse, search, order, pay, track delivery, rate products
- **Needs**: Product variety, quality assurance, transparent pricing, delivery tracking

### 2.3 Restaurant/Hotel/Grocery Store (B2B Buyer)
- **Goal**: Procure bulk farm products with consistency
- **Key Actions**: Browse bulk offerings, place orders, negotiate pricing, manage subscriptions
- **Needs**: Bulk pricing, supply contracts, recurring orders, dedicated farmer support

### 2.4 Delivery Partner
- **Goal**: Earn income by delivering orders
- **Key Actions**: Accept deliveries, track route, complete delivery, collect feedback
- **Needs**: Order assignments, route optimization, earnings tracking, performance ratings

### 2.5 Admin
- **Goal**: Manage platform, resolve disputes, ensure compliance
- **Key Actions**: Manage users, verify farmers, handle disputes, view analytics
- **Needs**: Dashboard, user management, dispute resolution, financial reports

---

## 3. Core Features - MVP

### Phase 1: Authentication & User Management
- User registration (all roles with role selection)
- Email/phone OTP verification
- Farmer verification with documents
- Profile management for all roles

### Phase 2: Farmer Product Management
- Product listing with categories (vegetables, fruits, grains, dairy, etc.)
- Product images and descriptions
- Inventory management (stock tracking, auto-deactivate out-of-stock)
- Pricing management

### Phase 3: Customer Discovery & Ordering
- Product browsing and search
- Filter by category, price, rating
- Farmer profile view with ratings and reviews
- Shopping cart and checkout
- Order history

### Phase 4: B2B Functionality
- Bulk product listings with tier pricing
- Order negotiation
- Supply contract management for recurring orders
- B2B specific payment terms

### Phase 5: Ordering & Delivery
- Order creation and confirmation
- Real-time order status tracking
- Delivery partner assignment
- Delivery status updates
- Order completion and feedback

### Phase 6: Payments & Payouts
- Secure payment gateway integration
- Multiple payment methods (cards, wallets, UPI)
- Farmer payout dashboard
- Transaction history

### Phase 7: Ratings, Reviews & Dispute Management
- Product and farmer ratings
- Review system with photos
- Complaint/dispute management
- Admin dispute resolution

---

## 4. Database Schema (MySQL)

### Core Tables

#### Users Table
```
- user_id (PK)
- email (UNIQUE)
- phone (UNIQUE)
- password_hash
- first_name
- last_name
- profile_image_url
- role (enum: Farmer, Customer, RestaurantOwner, DeliveryPartner, Admin)
- status (enum: Active, Inactive, Suspended, Pending)
- email_verified_at
- phone_verified_at
- created_at
- updated_at
```

#### Farmers Table
```
- farmer_id (PK, FK to Users)
- user_id (FK)
- farm_name
- farm_location (address)
- latitude, longitude
- phone_number
- farm_certificate_url
- id_proof_url
- bank_details
- rating (decimal)
- total_orders (int)
- verified_at (timestamp)
- verification_status (enum: Pending, Verified, Rejected)
- created_at, updated_at
```

#### Customers Table
```
- customer_id (PK, FK to Users)
- user_id (FK)
- default_address_id (FK)
- total_spent (decimal)
- total_orders (int)
- preferred_categories (JSON)
- created_at, updated_at
```

#### Restaurants/Hotels/Grocery Stores Table
```
- business_id (PK)
- user_id (FK)
- business_name
- business_type (enum: Restaurant, Hotel, GroceryStore)
- business_location
- latitude, longitude
- contact_person
- tax_id
- bulk_order_frequency (enum: Daily, Weekly, Monthly)
- credit_limit (decimal)
- created_at, updated_at
```

#### Delivery Partners Table
```
- delivery_partner_id (PK, FK to Users)
- user_id (FK)
- vehicle_type (enum: Bike, Car, Van)
- vehicle_number
- license_number
- current_location (geometry)
- status (enum: Available, OnDelivery, Offline)
- total_deliveries (int)
- rating (decimal)
- earnings (decimal)
- created_at, updated_at
```

#### Products Table
```
- product_id (PK)
- farmer_id (FK)
- product_name
- category (vegetables, fruits, grains, dairy, etc.)
- description
- image_urls (JSON array)
- unit_type (enum: kg, liter, dozen, piece)
- base_price (decimal)
- stock_quantity (int)
- minimum_order_quantity (int)
- status (enum: Active, Inactive, OutOfStock)
- rating (decimal)
- created_at, updated_at
```

#### Bulk Products Table
```
- bulk_product_id (PK)
- farmer_id (FK)
- product_id (FK)
- bulk_quantity_min (int)
- bulk_quantity_max (int)
- bulk_price_per_unit (decimal)
- minimum_order_frequency (enum: OneTime, Weekly, Monthly)
- available_until (date)
- created_at, updated_at
```

#### Categories Table
```
- category_id (PK)
- category_name (Vegetables, Fruits, Grains, Dairy, etc.)
- icon_url
- description
- display_order (int)
- created_at, updated_at
```

#### Addresses Table
```
- address_id (PK)
- user_id (FK)
- address_type (enum: Home, Office, Other)
- street_address
- city
- state
- postal_code
- latitude, longitude
- is_default (boolean)
- created_at, updated_at
```

#### Orders Table
```
- order_id (PK)
- customer_id (FK)
- farmer_id (FK)
- order_date
- delivery_address_id (FK)
- total_amount (decimal)
- discount_amount (decimal)
- delivery_fee (decimal)
- final_amount (decimal)
- status (enum: Pending, Confirmed, Processing, ReadyForPickup, InTransit, Delivered, Cancelled)
- payment_status (enum: Pending, Completed, Failed, Refunded)
- order_type (enum: Retail, Bulk)
- delivery_date (expected)
- created_at, updated_at
```

#### Order Items Table
```
- order_item_id (PK)
- order_id (FK)
- product_id (FK)
- quantity
- unit_price (decimal)
- item_total (decimal)
- created_at, updated_at
```

#### Deliveries Table
```
- delivery_id (PK)
- order_id (FK)
- delivery_partner_id (FK)
- pickup_address_id (FK - farmer location)
- delivery_address_id (FK)
- assigned_at
- picked_up_at
- delivered_at
- status (enum: Assigned, PickedUp, InTransit, Delivered, Failed, Cancelled)
- current_latitude, current_longitude
- estimated_delivery_time
- actual_delivery_time
- delivery_notes
- created_at, updated_at
```

#### Payments Table
```
- payment_id (PK)
- order_id (FK)
- payment_method (enum: CreditCard, DebitCard, UPI, Wallet, COD)
- amount (decimal)
- transaction_id (external)
- status (enum: Initiated, Processing, Completed, Failed, Refunded)
- payment_gateway (enum: Stripe, PayPal, Razorpay, etc.)
- created_at, updated_at
```

#### Farmer Payouts Table
```
- payout_id (PK)
- farmer_id (FK)
- total_orders_amount (decimal)
- platform_commission (decimal) - 5-10% commission
- payout_amount (decimal)
- status (enum: Pending, Processing, Completed, Failed)
- payout_method (enum: BankTransfer, Wallet)
- bank_account_id (FK)
- payout_date
- created_at, updated_at
```

#### Ratings & Reviews Table
```
- rating_id (PK)
- order_id (FK)
- product_id (FK)
- farmer_id (FK)
- customer_id (FK)
- rating_value (1-5 stars)
- review_text
- review_images (JSON array)
- helpful_count (int)
- status (enum: Active, Flagged, Hidden)
- created_at, updated_at
```

#### Disputes Table
```
- dispute_id (PK)
- order_id (FK)
- raised_by_user_id (FK) - Customer or Farmer
- dispute_type (enum: QualityIssue, QuantityMismatch, DelayedDelivery, DamagedProduct)
- description
- evidence_urls (JSON array)
- status (enum: Open, UnderReview, Resolved, Closed)
- resolution_type (enum: Refund, Replacement, Partial)
- admin_notes
- resolved_by_admin_id (FK)
- resolved_at
- created_at, updated_at
```

#### Subscriptions Table (Future - for recurring B2B orders)
```
- subscription_id (PK)
- business_id (FK)
- farmer_id (FK)
- product_id (FK)
- frequency (enum: Daily, Weekly, Monthly)
- quantity_per_order (int)
- price_per_unit (decimal)
- next_delivery_date
- status (enum: Active, Paused, Cancelled)
- created_at, updated_at
```

---

## 5. API Workflow Overview

### Authentication APIs
- POST /api/auth/register
- POST /api/auth/login
- POST /api/auth/verify-otp
- POST /api/auth/logout
- POST /api/auth/refresh-token

### Farmer APIs
- GET /api/farmers/{id} - Farmer profile
- PUT /api/farmers/{id} - Update profile
- POST /api/farmers/{id}/products - Add product
- GET /api/farmers/{id}/products - List products
- PUT /api/farmers/{id}/products/{productId} - Update product
- DELETE /api/farmers/{id}/products/{productId} - Delete product
- GET /api/farmers/{id}/orders - View orders
- GET /api/farmers/{id}/earnings - Earnings dashboard
- POST /api/farmers/{id}/payout-request - Request payout

### Customer APIs
- GET /api/products - Browse all products
- GET /api/products/search - Search products
- GET /api/categories - List categories
- GET /api/farmers - Discover farmers
- GET /api/farmers/{id} - Farmer profile & products
- POST /api/orders - Create order
- GET /api/orders - View orders
- GET /api/orders/{id} - Order details
- POST /api/orders/{id}/cancel - Cancel order
- POST /api/ratings - Add rating & review

### B2B (Restaurant/Hotel) APIs
- GET /api/bulk-products - Browse bulk offerings
- POST /api/bulk-orders - Place bulk order
- GET /api/bulk-orders - View bulk orders
- POST /api/subscriptions - Create supply contract
- GET /api/subscriptions - View subscriptions
- POST /api/subscriptions/{id}/pause - Pause subscription
- POST /api/subscriptions/{id}/cancel - Cancel subscription

### Delivery Partner APIs
- GET /api/delivery-partner/available-orders - Available deliveries
- POST /api/deliveries/{id}/accept - Accept delivery
- PATCH /api/deliveries/{id}/location - Update current location
- PATCH /api/deliveries/{id}/status - Update delivery status
- GET /api/delivery-partner/earnings - Earnings dashboard

### Admin APIs
- GET /api/admin/dashboard - Dashboard stats
- GET /api/admin/farmers - Manage farmers
- PATCH /api/admin/farmers/{id}/verify - Verify farmer
- GET /api/admin/disputes - View disputes
- POST /api/admin/disputes/{id}/resolve - Resolve dispute
- GET /api/admin/payments - Payment reports
- GET /api/admin/analytics - Platform analytics

---

## 6. Platform Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         Presentation Layer                  │
│  (Razor Pages, HTML/CSS, JavaScript - ASP.NET Core MVC)    │
├─────────────────────────────────────────────────────────────┤
│                         API Layer                           │
│         (REST APIs using ASP.NET Core Controllers)          │
├─────────────────────────────────────────────────────────────┤
│                      Business Logic Layer                   │
│             (Services, Repositories, Validators)            │
├─────────────────────────────────────────────────────────────┤
│                    Data Access Layer (EF Core)              │
│            (DbContext, Migrations, MySQL Database)          │
├─────────────────────────────────────────────────────────────┤
│              External Integrations                          │
│  (Payment Gateway, SMS, Email, Maps, Geolocation)          │
└─────────────────────────────────────────────────────────────┘
```

### Technology Stack
- **Backend**: ASP.NET Core 8.0 (MVC + API)
- **Database**: MySQL with Entity Framework Core
- **Frontend**: Razor Pages, Bootstrap 5, jQuery, Leaflet.js (maps)
- **Authentication**: JWT + Session
- **Payment**: Razorpay / Stripe integration
- **SMS/OTP**: Twilio / AWS SNS
- **Maps & Geolocation**: Leaflet.js / Google Maps API
- **File Storage**: Azure Blob Storage / AWS S3

---

## 7. Project Structure

```
Farm2U/
├── Models/                      # Database entities
│   ├── User.cs
│   ├── Farmer.cs
│   ├── Customer.cs
│   ├── Order.cs
│   ├── Product.cs
│   ├── Delivery.cs
│   └── ... (other entities)
├── ViewModels/                  # DTO for view binding
├── Services/                    # Business logic
│   ├── AuthService.cs
│   ├── FarmerService.cs
│   ├── ProductService.cs
│   ├── OrderService.cs
│   ├── PaymentService.cs
│   └── ... (other services)
├── Repositories/                # Data access
│   ├── IRepository.cs
│   ├── FarmerRepository.cs
│   └── ... (other repositories)
├── Controllers/                 # API endpoints
│   ├── AuthController.cs
│   ├── FarmersController.cs
│   ├── ProductsController.cs
│   └── ... (other controllers)
├── Pages/                       # Razor Pages (UI)
│   ├── Authentication/
│   ├── Farmer/
│   ├── Customer/
│   ├── Restaurant/
│   ├── DeliveryPartner/
│   └── Admin/
├── Data/
│   └── AppDbContext.cs          # Entity Framework context
├── Migrations/                  # Database migrations
├── wwwroot/                     # Static files
│   ├── css/
│   ├── js/
│   └── images/
└── Program.cs                   # Startup configuration
```

---

## 8. MVP Roadmap

### Sprint 1 (Week 1-2): Foundation
- [ ] Setup project structure and dependencies
- [ ] Create database schema and initial migrations
- [ ] Implement authentication and authorization
- [ ] Setup logging and error handling

### Sprint 2 (Week 3-4): User Management & Farmer Setup
- [ ] Farmer registration with verification
- [ ] Customer profile creation
- [ ] Admin dashboard setup
- [ ] Farmer product management UI

### Sprint 3 (Week 5-6): Product & Discovery
- [ ] Product listing and search
- [ ] Category management
- [ ] Farmer discovery (nearby farmers)
- [ ] Product filtering and sorting

### Sprint 4 (Week 7-8): Ordering & Cart
- [ ] Shopping cart functionality
- [ ] Order creation workflow
- [ ] Order history and tracking
- [ ] Order status management

### Sprint 5 (Week 9-10): Payments & Delivery
- [ ] Payment gateway integration
- [ ] Delivery partner assignment
- [ ] Real-time delivery tracking
- [ ] Order completion flow

### Sprint 6 (Week 11-12): Reviews, Ratings & B2B
- [ ] Rating and review system
- [ ] Dispute management
- [ ] Bulk order listings
- [ ] B2B order workflow

---

## 9. Revenue Model

1. **Platform Commission**: 5-10% commission on each order
2. **Seller Listing Fees**: Optional premium listing for featured products
3. **Logistics**: Delivery fee or partnership with logistics providers
4. **B2B Premium**: Higher fees for enterprise B2B features
5. **Advertising**: Farmers can promote their products

---

## 10. Security Considerations

- [ ] Encrypt sensitive data (passwords, bank details, payment info)
- [ ] Implement rate limiting on APIs
- [ ] Use JWT for API authentication
- [ ] Validate all inputs (XSS, SQL injection prevention)
- [ ] Regular security audits
- [ ] PCI DSS compliance for payment handling
- [ ] GDPR compliance for user data

---

## 11. Scalability & Performance

- Implement caching (Redis) for frequently accessed data
- Use CDN for static assets
- Implement database indexing on frequently queried fields
- Pagination for large datasets
- Load balancing for high traffic
- Microservices consideration for payment, delivery, notifications

---

## Next Steps

1. Finalize the project structure
2. Create database schema and run migrations
3. Implement authentication
4. Build Farmer and Customer pages
5. Integrate payment gateway
6. Implement delivery tracking
7. Add ratings and dispute management
8. Launch MVP with core features

