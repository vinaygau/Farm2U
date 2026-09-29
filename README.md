# Farm2U - Direct-to-Consumer Agritech Platform

![Status](https://img.shields.io/badge/status-MVP%20Ready-brightgreen)
![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-Proprietary-blue)

## 🌾 Overview

**Farm2U** is a revolutionary agritech platform that connects farmers directly with customers, restaurants, hotels, grocery stores, and bulk buyers—eliminating middlemen and maximizing farmer profits while ensuring fresh, affordable farm products to consumers.

### Key Value Propositions
- **For Farmers**: Increase income by 40-50% by selling directly
- **For Customers**: Get fresh products 20-30% cheaper with transparent sourcing
- **For Businesses**: Secure consistent supply at wholesale prices
- **For Delivery Partners**: Earn flexible income through deliveries

---

## 🚀 Quick Start

### Prerequisites
- .NET SDK 8.0+
- MySQL 8.0+
- Visual Studio 2022 / VS Code
- Git

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/yourusername/farm2u.git
cd farm2u

# 2. Restore dependencies
dotnet restore

# 3. Configure database connection in appsettings.json
# Update the DefaultConnection string with your MySQL credentials

# 4. Create and seed database
dotnet ef database update

# 5. Run the application
dotnet run

# Application will be available at: https://localhost:5001
```

### Default Credentials (Development)
- **Admin Email**: admin@farm2u.com | Password: Admin@123
- **Farmer Email**: farmer@farm2u.com | Password: Farmer@123
- **Customer Email**: customer@farm2u.com | Password: Customer@123

---

## 📁 Project Structure

```
Farm2U/
├── Models/                      # Domain entities (User, Product, Order, etc.)
├── ViewModels/                  # DTOs for view binding
├── Services/                    # Business logic
│   ├── AuthService.cs
│   ├── ProductService.cs
│   ├── OrderService.cs
│   ├── DeliveryService.cs
│   └── PaymentService.cs
├── Repositories/                # Data access layer
├── Controllers/                 # API endpoints
├── Data/                        # Entity Framework context
│   └── AppDbContext.cs
├── Pages/                       # Razor Pages (UI)
│   ├── Auth/                   # Login, Register, ForgotPassword
│   ├── Farmer/                 # Dashboard, AddProduct, Orders
│   ├── Customer/               # Browse, Cart, Orders, Reviews
│   ├── Restaurant/             # BulkOrder, Subscriptions
│   ├── DeliveryPartner/        # Dashboard, Deliveries, Earnings
│   └── Admin/                  # Dashboard, Disputes, Users
├── wwwroot/                    # Static files (CSS, JS, images)
├── Migrations/                 # Database migrations
├── ARCHITECTURE.md             # System architecture & design
├── SRS_PRD.md                 # Product requirements document
├── IMPLEMENTATION_GUIDE.md     # Implementation & deployment guide
└── README.md                   # This file
```

---

## 🎯 Core Features

### Phase 1: MVP (Weeks 1-12)

#### ✅ Authentication & User Management
- Multi-role registration (Farmer, Customer, Restaurant, Delivery Partner, Admin)
- Email/Phone OTP verification
- Farmer verification with documents
- JWT-based authentication

#### ✅ Farmer Features
- Product listing with images, pricing, inventory
- Order management dashboard
- Earnings tracking and payout system
- Bulk pricing tiers for B2B
- Supply contract creation

#### ✅ Customer Features
- Browse products by category
- Advanced search with filters
- Nearby farmer discovery (GPS-based)
- Shopping cart and checkout
- Order tracking with real-time delivery updates
- Product ratings and reviews

#### ✅ B2B Restaurant/Hotel Features
- View bulk product offerings
- Place bulk orders
- Create recurring supply subscriptions
- Wholesale pricing

#### ✅ Delivery Partner Features
- Accept delivery orders
- Real-time location tracking
- Order status updates
- Earnings dashboard

#### ✅ Admin Features
- Farmer verification and management
- Dispute resolution
- Platform analytics
- User management

### Phase 2 & 3: Future Enhancements
- AI-powered price recommendations
- Demand forecasting
- Delivery route optimization
- Mobile applications
- Multi-language support
- Advanced analytics

---

## 🔧 Technology Stack

| Component | Technology |
|-----------|-----------|
| **Backend** | ASP.NET Core 8.0, C# |
| **Frontend** | Razor Pages, Bootstrap 5, jQuery |
| **Database** | MySQL 8.0, Entity Framework Core |
| **Authentication** | JWT, Session-based |
| **APIs** | RESTful Architecture |
| **Payment Gateway** | Razorpay / Stripe |
| **Mapping & GPS** | Leaflet.js, Google Maps API |
| **OTP/SMS** | Twilio, AWS SNS |
| **Cloud Hosting** | Azure App Service, AWS EC2 |
| **Storage** | Azure Blob Storage, AWS S3 |
| **DevOps** | Docker, GitHub Actions, CI/CD |

---

## 📊 Database Schema Highlights

### Core Tables
- **Users**: User credentials and profiles for all roles
- **Farmers**: Farmer-specific details and verification
- **Products**: Product catalog with pricing and inventory
- **Orders**: Customer orders with line items
- **Deliveries**: Real-time delivery tracking
- **Payments**: Transaction records
- **Ratings**: Product and farmer reviews
- **FarmerPayouts**: Commission calculations and payouts

See [ARCHITECTURE.md](ARCHITECTURE.md#4-database-schema-mysql) for complete schema.

---

## 🔌 API Reference

### Authentication Endpoints
```
POST   /api/auth/register          # Register new user
POST   /api/auth/login             # User login
POST   /api/auth/verify-otp        # OTP verification
POST   /api/auth/logout            # User logout
```

### Product Endpoints
```
GET    /api/products               # Browse products
GET    /api/products/search        # Search products
POST   /api/products               # Add product (Farmer)
PUT    /api/products/{id}          # Update product (Farmer)
DELETE /api/products/{id}          # Delete product (Farmer)
```

### Order Endpoints
```
POST   /api/orders                 # Create order
GET    /api/orders                 # Get user orders
GET    /api/orders/{id}            # Get order details
PATCH  /api/orders/{id}/status     # Update order status
POST   /api/orders/{id}/cancel     # Cancel order
```

### Delivery Endpoints
```
GET    /api/deliveries/available   # Available orders (Partner)
POST   /api/deliveries/{id}/accept # Accept delivery
PATCH  /api/deliveries/{id}/location # Update location
PATCH  /api/deliveries/{id}/status # Update delivery status
```

### Payment Endpoints
```
POST   /api/payments               # Process payment
GET    /api/payments/{orderId}     # Get payment details
```

See [IMPLEMENTATION_GUIDE.md](IMPLEMENTATION_GUIDE.md#8-api-specifications) for complete API documentation.

---

## 🎨 UI Pages Overview

### Public Pages
- `/Auth/Register` - Multi-role registration
- `/Auth/Login` - User login
- `/Customer/Browse` - Product browsing and search

### Farmer Pages
- `/Farmer/Dashboard` - Order and earnings overview
- `/Farmer/AddProduct` - Add new product
- `/Farmer/Products` - Manage inventory
- `/Farmer/Orders` - View and manage orders
- `/Farmer/Earnings` - Payout dashboard

### Customer Pages
- `/Customer/Browse` - Browse and search products
- `/Customer/Cart` - Shopping cart
- `/Customer/Checkout` - Payment and delivery
- `/Customer/Orders` - Order history
- `/Customer/Profile` - User profile

### Restaurant Pages
- `/Restaurant/BulkOrder` - Browse bulk offerings
- `/Restaurant/Orders` - Bulk order history
- `/Restaurant/Subscriptions` - Manage subscriptions

### Delivery Pages
- `/DeliveryPartner/Dashboard` - Available orders and current deliveries
- `/DeliveryPartner/Earnings` - Earnings report

### Admin Pages
- `/Admin/Dashboard` - KPI overview
- `/Admin/Users` - User management
- `/Admin/Disputes` - Dispute resolution
- `/Admin/Analytics` - Platform analytics

---

## 🔐 Security Features

✅ SSL/TLS encryption for all data
✅ Password hashing with bcrypt
✅ SQL injection prevention
✅ XSS protection
✅ CSRF tokens for forms
✅ JWT token-based API authentication
✅ Rate limiting on endpoints
✅ Input validation and sanitization
✅ PCI DSS compliance for payments
✅ Regular security audits

---

## 📈 Business Metrics & KPIs

### Target Metrics (Month 6)
- **GMV (Gross Merchandise Value)**: ₹40 Lakhs
- **Daily Orders**: 3,000+
- **Active Farmers**: 200+
- **Active Customers**: 25,000+
- **Average Rating**: 4.5+ stars
- **On-Time Delivery**: 95%+

### Financial Projections
- **Revenue Streams**: Commission (60%), Premium Features (20%), Delivery (15%), Other (5%)
- **Break-Even GMV**: ₹30-40 L/month
- **Projected Break-Even**: Month 8-9

See [SRS_PRD.md](SRS_PRD.md#11-financial-projections-12-months) for detailed projections.

---

## 🚀 Deployment

### Development
```bash
dotnet run
```

### Docker
```bash
docker build -t farm2u .
docker run -p 80:80 farm2u
```

### Production (Azure)
```bash
# Publish application
dotnet publish -c Release

# Deploy to Azure App Service
az webapp up --name farm2u --resource-group myResourceGroup
```

See [IMPLEMENTATION_GUIDE.md](IMPLEMENTATION_GUIDE.md#deployment-instructions) for detailed deployment guide.

---

## 🧪 Testing

### Run Unit Tests
```bash
dotnet test
```

### Run Integration Tests
```bash
dotnet test --filter Category=Integration
```

### Code Coverage
```bash
dotnet test /p:CollectCoverage=true /p:CoverageFormat=lcov
```

---

## 📚 Documentation

- **[ARCHITECTURE.md](ARCHITECTURE.md)** - Complete system architecture, database design, API workflow
- **[SRS_PRD.md](SRS_PRD.md)** - Product requirements, business model, market analysis, roadmap
- **[IMPLEMENTATION_GUIDE.md](IMPLEMENTATION_GUIDE.md)** - Step-by-step implementation guide with code examples
- **API Reference** - Complete API documentation with examples
- **Database Schema** - Detailed schema with relationships

---

## 🤝 Contributing

We welcome contributions from the community! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📝 License

This project is proprietary and confidential. All rights reserved.

---

## 👥 Team

- **Product Owner**: [Your Name]
- **Tech Lead**: [Your Name]
- **Development Team**: [Team Members]

---

## 📞 Support & Contact

For questions, issues, or suggestions:
- Email: support@farm2u.com
- WhatsApp: +91-XXXXXXXXXX
- Discord: [Discord Channel Link]

---

## 🙏 Acknowledgments

This project is built to revolutionize India's agricultural supply chain and empower farmers with better market access and pricing.

---

## 📅 Project Timeline

| Phase | Duration | Status |
|-------|----------|--------|
| MVP Development | Weeks 1-12 | ✅ Architecture Ready |
| Farmer Onboarding | Weeks 1-8 | 🔄 In Progress |
| Customer App | Weeks 3-10 | 🔄 Development |
| B2B Features | Weeks 10-14 | ⏳ Upcoming |
| Smart Features | Weeks 15-26 | ⏳ Upcoming |
| National Expansion | Months 6-12 | ⏳ Upcoming |

---

## 🎯 Success Metrics

- 500+ daily active orders by Month 6
- 50,000+ active customers
- 200+ verified farmers
- 4.5+ average platform rating
- 95%+ on-time delivery rate
- Break-even by Month 8-9

---

## 🔄 Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | May 29, 2024 | Initial MVP release - Architecture, Database Design, UI Pages, Documentation |

---

**Last Updated**: May 29, 2024
**Repository**: https://github.com/yourusername/farm2u
**Status**: MVP Ready for Development & Deployment

---

## Next Steps

1. **Setup Development Environment** - Follow quick start guide
2. **Review Architecture** - Read ARCHITECTURE.md
3. **Understand Requirements** - Read SRS_PRD.md
4. **Start Implementation** - Follow IMPLEMENTATION_GUIDE.md
5. **Run Tests** - Execute test suite
6. **Deploy** - Use deployment instructions

Good luck with Farm2U! 🌾🚀

