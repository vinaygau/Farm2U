# Farm2U - Software Requirements Specification (SRS) & Product Requirements Document (PRD)

## 1. Executive Summary

**Farm2U** is a direct-to-consumer (D2C) agritech marketplace platform that revolutionizes the farm-to-table supply chain by eliminating middlemen and connecting farmers directly with customers, restaurants, hotels, grocery stores, and bulk buyers. The platform maximizes farmer profits while ensuring fresh, affordable, and quality farm products to consumers.

**Vision**: Empower farmers with digital tools to reach markets directly and increase income by 40-50%, while providing consumers with fresh, affordable, and transparent sourcing of farm products.

**Mission**: Build a trustworthy, scalable, and user-friendly platform that removes intermediaries from the agricultural supply chain.

---

## 2. Business Model & Revenue Streams

### 2.1 Revenue Streams

1. **Platform Commission** (Primary Revenue)
   - 5-10% commission on each transaction
   - Varies by product category and order type
   - Estimated: 50-60% of total revenue

2. **Premium Seller Features** (Secondary Revenue)
   - Featured product listing: ₹500-1000/month
   - Promoted farmer profiles: ₹1000-2000/month
   - Analytics dashboard for farmers: ₹2000-3000/month
   - Estimated: 15-20% of total revenue

3. **Logistics & Delivery Fees**
   - Delivery fee from customer: ₹20-100 per order
   - Partnership with logistics providers or own fleet
   - Estimated: 15-20% of total revenue

4. **B2B Premium Services**
   - Subscription management tools: ₹5000-10000/month
   - Bulk order API access: ₹10000-25000/month
   - Dedicated account manager: ₹20000-50000/month
   - Estimated: 10-15% of total revenue

5. **Advertising & Sponsored Listings**
   - Farmers can promote products
   - Business featured listings
   - Estimated: 5-10% of total revenue

### 2.2 Cost Structure

- **Technology**: Server, cloud infrastructure, database
- **Operations**: Customer support, dispute resolution, compliance
- **Marketing**: User acquisition, farmer onboarding
- **Logistics**: Delivery partner incentives, packaging
- **Payments**: Payment gateway fees (2-3% per transaction)

### 2.3 Unit Economics (Projected)

- Average order value: ₹300-500
- Platform commission: ₹20-50 (5-10%)
- Delivery fee: ₹25-40
- Customer acquisition cost: ₹150-300
- Break-even: 3-4 orders per customer

---

## 3. Market Analysis & Opportunity

### 3.1 Market Size
- Indian agriculture sector: $250+ billion
- E-commerce penetration in agri: <5%
- Target addressable market: $10+ billion (India)

### 3.2 Customer Segments
1. **Urban Consumers** (Ages 25-45)
   - Seeking fresh, organic, chemical-free products
   - Willing to pay premium (20-30% more)
   - High adoption of digital platforms

2. **Restaurants & Hotels**
   - Need consistent supply of fresh ingredients
   - Prefer direct relationships with suppliers
   - Opportunity for recurring revenue

3. **Retail Grocery Stores**
   - Want competitive pricing for bulk purchases
   - Need reliable supply chain
   - Direct farmer sourcing reduces costs

4. **Bulk Buyers & Cooperatives**
   - Purchase in large quantities
   - Need transparent pricing and quality assurance

### 3.3 Competitive Landscape
- Competitors: BigBasket, Jumbotail, DeHaat, AgroStar
- Our differentiation: Direct farmer-to-customer model, no middlemen, better farmer margins

---

## 4. Product Roadmap & Features

### Phase 1 (Weeks 1-12): MVP Launch
**Target**: 50 farmers, 5,000 customers, 500 daily orders

**Features**:
- User registration for all roles
- Farmer verification system
- Product listing (5 categories: vegetables, fruits, grains, dairy, spices)
- Search & browse functionality
- Shopping cart & checkout
- Payment gateway integration
- Order tracking & delivery
- Basic ratings and reviews
- Farmer payout system

**Success Metrics**:
- 500 daily active orders
- 4.5+ average rating
- 95% on-time deliveries
- 30% repeat customer rate

### Phase 2 (Weeks 13-26): Scale & B2B
**Target**: 200 farmers, 25,000 customers, 3,000 daily orders

**New Features**:
- Bulk product listings
- B2B ordering for restaurants/hotels
- Subscription management (recurring orders)
- Supply contract negotiation
- Advanced search filters (organic certified, local, etc.)
- In-app messaging between farmers & customers
- Wallet payment option
- Inventory auto-deactivation for out-of-stock products

**Success Metrics**:
- 3,000+ daily orders
- 500+ B2B buyers
- 10,000 recurring subscriptions
- 20% of GMV from B2B

### Phase 3 (Weeks 27-52): Smart Features & Optimization
**Target**: 500+ farmers, 50,000+ customers

**New Features**:
- AI-powered price recommendation engine
- Demand forecasting for farmers
- Dynamic pricing based on demand
- Crop recommendations based on weather & soil
- Delivery optimization using route optimization
- Advanced analytics for farmers & admin
- Multi-language support
- Progressive web app (PWA)

**Success Metrics**:
- 10,000+ daily orders
- 40% farmer earning increase
- 25% delivery cost reduction
- 4.7+ average rating

---

## 5. Core User Stories & Functional Requirements

### 5.1 Farmer User Stories

#### Story 1: Farmer Registration & Verification
```
As a farmer,
I want to register on the platform with my basic details,
So that I can start selling my farm products.

Acceptance Criteria:
✓ Easy multi-step registration form
✓ Mobile number and email verification via OTP
✓ Farm location with GPS coordinates
✓ Document upload (ID proof, farm certificate)
✓ Bank account details for payouts
✓ Email confirmation for account activation
```

#### Story 2: Product Listing Management
```
As a farmer,
I want to add, edit, and manage my farm products,
So that customers can browse and purchase them.

Acceptance Criteria:
✓ Add products with name, category, price, stock
✓ Upload up to 5 product images
✓ Set minimum order quantity
✓ Real-time inventory management
✓ Bulk pricing tiers (for B2B)
✓ Auto-deactivate out-of-stock products
✓ Organic certification badge
```

#### Story 3: Order & Earnings Dashboard
```
As a farmer,
I want to see all my orders and earnings in a dashboard,
So that I can track my sales and income.

Acceptance Criteria:
✓ Real-time order updates
✓ Order status tracking
✓ Daily/weekly/monthly earnings summary
✓ Commission breakdown per order
✓ Payout schedule and history
✓ Download earnings reports
```

#### Story 4: Supply Contracts for B2B
```
As a farmer,
I want to create recurring supply contracts with restaurants/hotels,
So that I can secure consistent income from bulk orders.

Acceptance Criteria:
✓ Define bulk pricing
✓ Set delivery frequency (daily, weekly, monthly)
✓ Manage active contracts
✓ Track bulk order fulfillment
✓ Adjust pricing and terms
```

### 5.2 Customer User Stories

#### Story 5: Browse & Search Products
```
As a customer,
I want to browse and search for fresh farm products,
So that I can find what I need easily.

Acceptance Criteria:
✓ Product browsing by category
✓ Advanced search with filters (price, rating, farmer distance)
✓ Nearby farmer discovery (GPS-based)
✓ Product reviews and ratings
✓ Organic/certified badges
✓ Stock availability indicators
```

#### Story 6: Shopping Cart & Checkout
```
As a customer,
I want to add products to cart and checkout securely,
So that I can purchase products easily.

Acceptance Criteria:
✓ Add/remove items from cart
✓ Multiple quantity selection
✓ Save cart for later
✓ Promo code support
✓ Multiple delivery addresses
✓ Secure payment gateway
```

#### Story 7: Order Tracking & Delivery
```
As a customer,
I want to track my order from purchase to delivery,
So that I know when to expect my products.

Acceptance Criteria:
✓ Real-time order status (pending, confirmed, in-transit, delivered)
✓ Delivery partner location tracking on map
✓ Push notifications for order updates
✓ Estimated delivery time
✓ Delivery partner contact information
```

#### Story 8: Rate & Review Products
```
As a customer,
I want to rate and review products after delivery,
So that I can help other customers make informed decisions.

Acceptance Criteria:
✓ 5-star rating system
✓ Write text review (up to 500 chars)
✓ Upload review photos
✓ Rate farmer and delivery partner separately
✓ Helpful vote count for reviews
✓ Moderation for inappropriate reviews
```

### 5.3 Restaurant/Hotel (B2B) User Stories

#### Story 9: Bulk Order Management
```
As a restaurant owner,
I want to place bulk orders with direct farmers,
So that I can get fresh ingredients at wholesale prices.

Acceptance Criteria:
✓ View available bulk products and pricing
✓ Bulk pricing tiers displayed clearly
✓ Place orders with custom quantities
✓ Order history and previous orders
✓ Download invoices and receipts
```

#### Story 10: Supply Subscriptions
```
As a restaurant owner,
I want to create recurring supply contracts,
So that I have consistent supply of ingredients.

Acceptance Criteria:
✓ Easy subscription creation
✓ Set delivery frequency and quantity
✓ Auto-renewal with payment
✓ Pause/cancel subscriptions
✓ Subscription history and alerts
✓ Dedicated farmer support
```

### 5.4 Delivery Partner User Stories

#### Story 11: Accept & Track Deliveries
```
As a delivery partner,
I want to accept and track delivery orders,
So that I can earn income by delivering products.

Acceptance Criteria:
✓ View available delivery orders
✓ Accept/reject orders
✓ Route optimization
✓ Real-time GPS tracking
✓ Delivery status update
✓ Mark delivery as complete
```

#### Story 12: Earnings & Performance
```
As a delivery partner,
I want to track my earnings and performance,
So that I can monitor my income and ratings.

Acceptance Criteria:
✓ Daily earnings dashboard
✓ Weekly/monthly earnings summary
✓ Customer ratings and feedback
✓ Performance metrics
✓ Payout schedule and history
✓ Download earning reports
```

### 5.5 Admin User Stories

#### Story 13: User Management & Verification
```
As an admin,
I want to manage and verify users (farmers, customers, delivery partners),
So that I can ensure platform quality and compliance.

Acceptance Criteria:
✓ View all users and their details
✓ Verify farmers with document review
✓ Suspend/ban users for violations
✓ View user reports and analytics
```

#### Story 14: Dispute Resolution
```
As an admin,
I want to manage customer disputes,
So that I can resolve issues and maintain platform trust.

Acceptance Criteria:
✓ View open disputes
✓ Review dispute details and evidence
✓ Communicate with involved parties
✓ Make resolution decisions (refund, replacement, etc.)
✓ Track dispute resolution time
```

#### Story 15: Platform Analytics
```
As an admin,
I want to view platform-wide analytics and reports,
So that I can make data-driven business decisions.

Acceptance Criteria:
✓ Revenue dashboards
✓ Order and transaction analytics
✓ User growth metrics
✓ Product performance reports
✓ Farmer and delivery partner ratings
✓ Custom report generation
```

---

## 6. Non-Functional Requirements

### 6.1 Performance
- Page load time: < 2 seconds
- Search results: < 500ms
- API response time: < 200ms
- Concurrent users support: 10,000+

### 6.2 Scalability
- Horizontal scaling for web servers
- Database sharding for large datasets
- CDN for static asset delivery
- Message queue for async operations

### 6.3 Security
- SSL/TLS encryption for all data
- Password hashing with bcrypt
- SQL injection prevention
- XSS protection
- CSRF tokens for forms
- Rate limiting on APIs
- PCI DSS compliance for payments

### 6.4 Reliability
- 99.9% uptime SLA
- Database replication and backups
- Automated failover systems
- Disaster recovery plan

### 6.5 Usability
- Mobile-responsive design
- Accessible for users with disabilities (WCAG 2.1)
- Multi-language support (Hindi, English initially)
- Intuitive UI for low-tech farmers

### 6.6 Compliance
- GDPR compliance for data handling
- Local data residency (India)
- Tax compliance (GST, TDS)
- Consumer protection act compliance

---

## 7. Technical Specifications

### 7.1 Technology Stack
- **Frontend**: Razor Pages, Bootstrap 5, jQuery, Leaflet.js
- **Backend**: ASP.NET Core 8.0, C#
- **Database**: MySQL 8.0
- **ORM**: Entity Framework Core
- **Authentication**: JWT, Session-based
- **APIs**: RESTful architecture
- **Payment Gateway**: Razorpay / Stripe
- **Maps & GPS**: Leaflet.js / Google Maps API
- **SMS/OTP**: Twilio / AWS SNS
- **Hosting**: Azure App Service / AWS EC2
- **Storage**: Azure Blob Storage / AWS S3
- **DevOps**: Docker, GitHub Actions, CI/CD pipelines

### 7.2 System Architecture
```
┌─────────────────────────────────────────┐
│        Presentation Layer                │
│  (Razor Pages, HTML, CSS, JavaScript)   │
├─────────────────────────────────────────┤
│         API Layer (REST)                 │
│    (ASP.NET Core Controllers)            │
├─────────────────────────────────────────┤
│     Business Logic Layer                 │
│   (Services, Repositories, Validators)   │
├─────────────────────────────────────────┤
│     Data Access Layer (EF Core)          │
│        (MySQL Database)                  │
├─────────────────────────────────────────┤
│   Third-party Integrations               │
│ (Payment, SMS, Maps, Storage, etc.)      │
└─────────────────────────────────────────┘
```

---

## 8. API Specifications

### 8.1 Authentication APIs

#### POST /api/auth/register
Register a new user
```json
Request:
{
  "email": "user@example.com",
  "phone": "9876543210",
  "firstName": "Raj",
  "lastName": "Kumar",
  "password": "Secure@123",
  "role": "Farmer"
}

Response (200):
{
  "userId": 1,
  "email": "user@example.com",
  "message": "OTP sent to your phone"
}
```

#### POST /api/auth/login
User login
```json
Request:
{
  "email": "user@example.com",
  "password": "Secure@123"
}

Response (200):
{
  "token": "JWT_TOKEN_HERE",
  "userId": 1,
  "role": "Farmer",
  "expiresIn": 3600
}
```

### 8.2 Product APIs

#### GET /api/products
Get all products with filters
```json
Query Parameters:
- category: "Vegetables"
- minPrice: 10
- maxPrice: 100
- lat: 28.6139
- lng: 77.2090
- radius: 5 (km)

Response (200):
{
  "data": [
    {
      "productId": 1,
      "productName": "Organic Tomato",
      "price": 45,
      "category": "Vegetables",
      "farmerId": 10,
      "farmerName": "Green Valley Farm",
      "rating": 4.8,
      "imageUrl": "...",
      "stock": 100
    }
  ],
  "total": 150
}
```

#### POST /api/farmers/{farmerId}/products
Add a new product
```json
Request:
{
  "productName": "Organic Tomato",
  "category": "Vegetables",
  "description": "Fresh organic tomatoes from my farm",
  "price": 45,
  "unitType": "kg",
  "stock": 100,
  "minimumOrder": 1,
  "imageUrls": ["..."]
}

Response (201):
{
  "productId": 1,
  "message": "Product added successfully"
}
```

### 8.3 Order APIs

#### POST /api/orders
Create a new order
```json
Request:
{
  "customerId": 5,
  "farmerId": 10,
  "deliveryAddressId": 3,
  "items": [
    {
      "productId": 1,
      "quantity": 2
    }
  ],
  "paymentMethod": "CreditCard"
}

Response (201):
{
  "orderId": 245,
  "totalAmount": 190,
  "status": "Pending",
  "message": "Order created successfully"
}
```

#### GET /api/orders/{orderId}
Get order details
```json
Response (200):
{
  "orderId": 245,
  "customerId": 5,
  "farmerId": 10,
  "orderDate": "2024-05-29T10:30:00Z",
  "status": "In Transit",
  "items": [...],
  "totalAmount": 190,
  "delivery": {
    "deliveryPartnerId": 15,
    "status": "In Transit",
    "currentLocation": {
      "latitude": 28.6139,
      "longitude": 77.2090
    },
    "estimatedDeliveryTime": "2024-05-29T11:45:00Z"
  }
}
```

### 8.4 Payment APIs

#### POST /api/payments
Process payment
```json
Request:
{
  "orderId": 245,
  "amount": 190,
  "paymentMethod": "CreditCard",
  "transactionId": "TXN_123456"
}

Response (200):
{
  "paymentId": 567,
  "status": "Completed",
  "transactionId": "TXN_123456"
}
```

### 8.5 Rating APIs

#### POST /api/ratings
Submit product rating and review
```json
Request:
{
  "orderId": 245,
  "productId": 1,
  "farmerId": 10,
  "ratingValue": 5,
  "reviewText": "Excellent quality tomatoes!",
  "images": ["..."]
}

Response (201):
{
  "ratingId": 789,
  "message": "Thank you for your review"
}
```

### 8.6 Payout APIs

#### POST /api/farmers/{farmerId}/payout-request
Request farmer payout
```json
Request:
{
  "amount": 5000,
  "payoutMethod": "BankTransfer"
}

Response (201):
{
  "payoutId": 1001,
  "status": "Pending",
  "amount": 5000
}
```

---

## 9. Data Models & Database Schema (Summary)

Key tables:
- **Users**: Store user credentials and profile
- **Farmers**: Farmer-specific details
- **Customers**: Customer-specific details
- **Products**: Product catalog
- **Orders**: Customer orders
- **OrderItems**: Individual items in orders
- **Deliveries**: Delivery tracking
- **Payments**: Payment records
- **Ratings**: Product and farmer ratings
- **Disputes**: Dispute tracking
- **FarmerPayouts**: Payout records

---

## 10. Go-To-Market Strategy

### 10.1 Pre-Launch (Weeks 1-4)
- Farmer outreach in 2-3 pilot cities
- Recruit 30-50 farmers with incentives
- Build closed beta community

### 10.2 Launch Phase (Week 5-8)
- Soft launch in Delhi NCR region
- Target 100 farmers and 2,000 customers
- Heavy social media and community marketing
- Farmer incentive programs
- Early adopter rewards for customers

### 10.3 Growth Phase (Months 3-6)
- Expand to 3-5 tier-1 cities
- 500+ farmers, 25,000+ customers
- B2B partnerships with restaurants
- Influencer collaborations
- Performance-based marketing

### 10.4 Scale Phase (Months 6-12)
- National expansion
- 1000+ farmers, 100,000+ customers
- Brand building and thought leadership
- Technology partnerships
- Series A fundraising readiness

### 10.5 Customer Acquisition Strategy

**For Farmers**:
- Direct outreach to farm groups and cooperatives
- Incentive programs for early adopters (0% commission first 3 months)
- Free training on digital product listing
- Guaranteed payment protection

**For Customers**:
- Digital marketing (Google, Facebook, Instagram)
- Referral programs (₹100 credit per referral)
- Early adopter discounts (20% off first 5 orders)
- WhatsApp community groups
- Local partnerships with RWAs, societies

**For B2B Buyers**:
- Direct sales to restaurants and hotels
- Free trial period
- Volume-based discounts
- Dedicated account managers

---

## 11. Financial Projections (12 Months)

### 11.1 Key Assumptions
- Average order value: ₹400
- Platform commission: 8%
- Monthly growth rate: 20%
- Customer repeat rate: 40%
- CAC: ₹200, LTV: ₹2000

### 11.2 Revenue Projections

| Month | GMV (₹L) | Orders | Commission (₹L) | Premium (₹L) | Delivery (₹L) | Total Revenue (₹L) |
|-------|----------|---------|-----------------|---------------|--------------------|----------------------|
| 1     | 2        | 5,000   | 0.16            | 0.02          | 0.05               | 0.23                |
| 3     | 8        | 20,000  | 0.64            | 0.08          | 0.15               | 0.87                |
| 6     | 40       | 100,000 | 3.20            | 0.40          | 0.75               | 4.35                |
| 12    | 200      | 500,000 | 16.00           | 2.00          | 3.75               | 21.75               |

### 11.3 Cost Projections (Monthly)

| Item | Month 1 | Month 6 | Month 12 |
|------|---------|---------|----------|
| Technology | 4 L | 8 L | 15 L |
| Operations | 5 L | 15 L | 30 L |
| Marketing | 8 L | 20 L | 40 L |
| Logistics | 1 L | 5 L | 10 L |
| Payments | 0.2 L | 1 L | 3 L |
| **Total** | **18 L** | **49 L** | **98 L** |

### 11.4 Break-Even Analysis
- Break-even GMV: ₹30-40 L per month
- Projected break-even: Month 8-9
- Unit economics become positive by Month 3

---

## 12. Risk Analysis & Mitigation

### 12.1 Market Risks
| Risk | Impact | Probability | Mitigation |
|------|--------|------------|-----------|
| Low farmer adoption | High | Medium | Incentive programs, direct outreach |
| High customer acquisition cost | High | Medium | Organic growth, referral programs |
| Competition from large players | High | High | Focus on farmer margins, quality |

### 12.2 Operational Risks
| Risk | Impact | Probability | Mitigation |
|------|--------|------------|-----------|
| Supply chain disruptions | Medium | Medium | Multiple farmer partners, storage |
| Delivery quality issues | High | Medium | Partner verification, ratings |
| Payment fraud | High | Low | Payment fraud detection, KYC |

### 12.3 Technology Risks
| Risk | Impact | Probability | Mitigation |
|------|--------|------------|-----------|
| System downtime | High | Low | 99.9% SLA, redundancy |
| Data breach | High | Low | Encryption, compliance, audits |
| Scalability issues | Medium | Medium | Cloud infrastructure, caching |

---

## 13. Success Metrics & KPIs

### 13.1 User Metrics
- **Monthly Active Users (MAU)**: Target 50,000 by Month 6
- **Farmer Retention**: 80%+ after 6 months
- **Customer Retention**: 40%+ repeat purchase rate

### 13.2 Transaction Metrics
- **Gross Merchandise Value (GMV)**: ₹40 L by Month 6
- **Average Order Value (AOV)**: ₹400-500
- **Orders Per Day**: 3,000+ by Month 6
- **Order Completion Rate**: 98%+

### 13.3 Quality Metrics
- **Average Rating**: 4.5+ stars
- **On-Time Delivery Rate**: 95%+
- **Customer Satisfaction Score (CSAT)**: 4.2+/5
- **Dispute Resolution Time**: < 3 days average

### 13.4 Financial Metrics
- **Revenue Growth Rate**: 20%+ monthly
- **Customer Acquisition Cost (CAC)**: ₹150-200
- **Lifetime Value (LTV)**: ₹2000+
- **LTV/CAC Ratio**: > 10:1

### 13.5 Network Metrics
- **Number of Farmers**: 500+ by Month 6
- **Product Catalog**: 5,000+ SKUs by Month 6
- **Delivery Partner Fleet**: 200+ by Month 6

---

## 14. Implementation Roadmap

### Phase 1: Foundation (Weeks 1-12)
- [ ] Finalize tech stack and architecture
- [ ] Implement MVP features
- [ ] Database setup and migrations
- [ ] Payment gateway integration
- [ ] Farmer verification system
- [ ] Order management system
- [ ] Delivery tracking

### Phase 2: Enhancement (Weeks 13-26)
- [ ] B2B bulk ordering
- [ ] Subscription management
- [ ] Advanced analytics
- [ ] Messaging system
- [ ] Wallet integration
- [ ] Inventory management

### Phase 3: Optimization (Weeks 27-52)
- [ ] AI pricing engine
- [ ] Demand forecasting
- [ ] Delivery optimization
- [ ] Mobile app launch
- [ ] Multi-language support
- [ ] PWA implementation

---

## 15. Appendix: Success Stories & Use Cases

### Use Case 1: Farmer Success Story
**Rajesh Kumar** - Vegetable farmer from Punjab
- Before: Selling through middlemen, 40% margin loss
- After using Farm2U: Direct sales, 50% increase in revenue, 10x customer relationships
- Revenue increase: ₹2 L/month → ₹5 L/month

### Use Case 2: Customer Success Story
**Priya Singh** - Homemaker, Delhi
- Before: Buying vegetables from local market, inconsistent quality
- After Farm2U: Get fresh vegetables at home, 15% cheaper, transparent source
- Monthly spend: ₹3,000-4,000, 90%+ satisfaction

### Use Case 3: B2B Success Story
**Sundar Hotel** - Restaurant chain, Delhi
- Before: Multiple suppliers, high cost, quality inconsistency
- After Farm2U: Single platform, direct from farmers, 20% cost reduction
- Monthly procurement: ₹3 L, Subscription: 15 daily deliveries

---

## 16. Conclusion

Farm2U represents a significant opportunity to transform India's agricultural supply chain. By connecting farmers directly with customers and businesses, we can:

✓ Increase farmer income by 40-50%
✓ Reduce product costs for consumers by 20-30%
✓ Create thousands of direct and indirect jobs
✓ Build a ₹500+ Cr revenue opportunity within 5 years

The MVP is designed to validate the core model and build investor confidence for Series A fundraising.

---

## Document Version
- Version: 1.0
- Last Updated: May 29, 2024
- Author: Farm2U Product Team
- Status: Ready for Implementation

