# Farm2U - Complete API Reference & Implementation Guide

## Quick Start Guide

### 1. Project Setup

#### Prerequisites
- .NET SDK 8.0 or higher
- MySQL 8.0 or higher
- Visual Studio 2022 or VS Code
- Git

#### Installation Steps

```bash
# Clone repository
git clone https://github.com/yourusername/farm2u.git
cd farm2u

# Install dependencies
dotnet restore

# Update database connection string in appsettings.json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=Farm2UDb;User Id=root;Password=your_password;"
  }
}

# Create and seed database
dotnet ef database update
```

### 2. Authentication Implementation

#### JWT Token Configuration

Add to `Program.cs`:
```csharp
// Add authentication services
services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.ASCII.GetBytes(
                configuration["Jwt:SecretKey"])),
            ValidateIssuer = false,
            ValidateAudience = false,
            ValidateLifetime = true
        };
    });

// Add authorization
services.AddAuthorization();

// Add CORS
services.AddCors(options =>
{
    options.AddPolicy("AllowAll", builder =>
    {
        builder.AllowAnyOrigin()
               .AllowAnyMethod()
               .AllowAnyHeader();
    });
});
```

#### User Registration Service

```csharp
public class AuthService
{
    private readonly AppDbContext _context;
    private readonly IConfiguration _configuration;

    public async Task<(bool success, string message, User user)> RegisterAsync(
        string email, string phone, string password, string firstName, 
        string lastName, UserRole role)
    {
        // Check if user exists
        var existingUser = await _context.Users
            .FirstOrDefaultAsync(u => u.Email == email || u.Phone == phone);
        
        if (existingUser != null)
            return (false, "User already exists", null);

        // Hash password
        var hashedPassword = BCrypt.Net.BCrypt.HashPassword(password);

        // Create user
        var user = new User
        {
            Email = email,
            Phone = phone,
            PasswordHash = hashedPassword,
            FirstName = firstName,
            LastName = lastName,
            Role = role,
            Status = UserStatus.Pending,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _context.Users.Add(user);
        await _context.SaveChangesAsync();

        return (true, "User registered successfully", user);
    }

    public async Task<(bool success, string token, User user)> LoginAsync(
        string email, string password)
    {
        var user = await _context.Users
            .FirstOrDefaultAsync(u => u.Email == email);

        if (user == null || !BCrypt.Net.BCrypt.Verify(password, user.PasswordHash))
            return (false, null, null);

        var token = GenerateJwtToken(user);
        return (true, token, user);
    }

    private string GenerateJwtToken(User user)
    {
        var key = new SymmetricSecurityKey(Encoding.ASCII.GetBytes(
            _configuration["Jwt:SecretKey"]));
        var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim("userId", user.UserId.ToString()),
            new Claim("email", user.Email),
            new Claim("role", user.Role.ToString())
        };

        var token = new JwtSecurityToken(
            claims: claims,
            expires: DateTime.UtcNow.AddHours(24),
            signingCredentials: credentials);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
```

### 3. Core Services Implementation

#### Product Service

```csharp
public class ProductService
{
    private readonly AppDbContext _context;

    public async Task<Product> AddProductAsync(int farmerId, Product product)
    {
        product.FarmerId = farmerId;
        product.Status = ProductStatus.Active;
        product.CreatedAt = DateTime.UtcNow;

        _context.Products.Add(product);
        await _context.SaveChangesAsync();
        return product;
    }

    public async Task<List<Product>> GetProductsByCategoryAsync(
        ProductCategory category, int? limit = 20)
    {
        return await _context.Products
            .Where(p => p.Category == category && p.Status == ProductStatus.Active)
            .OrderByDescending(p => p.Rating)
            .Take(limit.Value)
            .ToListAsync();
    }

    public async Task<List<Product>> SearchProductsAsync(
        string searchTerm, int? maxPrice = null, double? latitude = null, 
        double? longitude = null)
    {
        var query = _context.Products
            .Where(p => p.ProductName.Contains(searchTerm) && 
                       p.Status == ProductStatus.Active)
            .AsQueryable();

        if (maxPrice.HasValue)
            query = query.Where(p => p.BasePrice <= maxPrice);

        // Add geolocation filtering if coordinates provided
        if (latitude.HasValue && longitude.HasValue)
        {
            query = query
                .Join(_context.Farmers, p => p.FarmerId, f => f.FarmerId,
                    (p, f) => new { Product = p, Farmer = f })
                .Where(x => CalculateDistance(latitude.Value, longitude.Value,
                    x.Farmer.Latitude, x.Farmer.Longitude) <= 5) // 5km radius
                .Select(x => x.Product)
                .AsQueryable();
        }

        return await query.OrderByDescending(p => p.Rating).ToListAsync();
    }

    private double CalculateDistance(double lat1, double lon1, 
        double lat2, double lon2)
    {
        // Haversine formula for distance calculation
        const double R = 6371; // Earth's radius in km
        var dLat = (lat2 - lat1) * Math.PI / 180;
        var dLon = (lon2 - lon1) * Math.PI / 180;
        var a = Math.Sin(dLat / 2) * Math.Sin(dLat / 2) +
                Math.Cos(lat1 * Math.PI / 180) * Math.Cos(lat2 * Math.PI / 180) *
                Math.Sin(dLon / 2) * Math.Sin(dLon / 2);
        var c = 2 * Math.Asin(Math.Sqrt(a));
        return R * c;
    }
}
```

#### Order Service

```csharp
public class OrderService
{
    private readonly AppDbContext _context;
    private readonly IPaymentService _paymentService;
    private readonly INotificationService _notificationService;

    public async Task<Order> CreateOrderAsync(int customerId, int farmerId,
        List<OrderItemDto> items, int deliveryAddressId, 
        PaymentMethod paymentMethod)
    {
        // Calculate total amount
        decimal totalAmount = 0;
        var orderItems = new List<OrderItem>();

        foreach (var item in items)
        {
            var product = await _context.Products.FindAsync(item.ProductId);
            if (product == null || product.StockQuantity < item.Quantity)
                throw new InvalidOperationException("Product unavailable");

            var orderItem = new OrderItem
            {
                ProductId = product.ProductId,
                Quantity = item.Quantity,
                UnitPrice = product.BasePrice,
                ItemTotal = product.BasePrice * item.Quantity
            };
            orderItems.Add(orderItem);
            totalAmount += orderItem.ItemTotal;

            // Update product stock
            product.StockQuantity -= item.Quantity;
            if (product.StockQuantity == 0)
                product.Status = ProductStatus.OutOfStock;
        }

        // Add delivery fee
        decimal deliveryFee = 30; // Fixed fee for now
        decimal finalAmount = totalAmount + deliveryFee;

        var order = new Order
        {
            CustomerId = customerId,
            FarmerId = farmerId,
            OrderDate = DateTime.UtcNow,
            DeliveryAddressId = deliveryAddressId,
            TotalAmount = totalAmount,
            DeliveryFee = deliveryFee,
            FinalAmount = finalAmount,
            Status = OrderStatus.Pending,
            PaymentStatus = PaymentStatus.Pending,
            OrderType = OrderType.Retail,
            OrderItems = orderItems,
            CreatedAt = DateTime.UtcNow
        };

        _context.Orders.Add(order);
        await _context.SaveChangesAsync();

        // Process payment
        await _paymentService.ProcessPaymentAsync(order.OrderId, 
            finalAmount, paymentMethod);

        // Send notifications
        await _notificationService.NotifyFarmerAsync(farmerId, 
            $"New order #{order.OrderId}");
        await _notificationService.NotifyCustomerAsync(customerId, 
            $"Order #{order.OrderId} confirmed");

        return order;
    }

    public async Task<Order> GetOrderByIdAsync(int orderId)
    {
        return await _context.Orders
            .Include(o => o.OrderItems)
            .ThenInclude(oi => oi.Product)
            .Include(o => o.Delivery)
            .Include(o => o.Payment)
            .FirstOrDefaultAsync(o => o.OrderId == orderId);
    }

    public async Task UpdateOrderStatusAsync(int orderId, OrderStatus status)
    {
        var order = await _context.Orders.FindAsync(orderId);
        if (order == null)
            throw new InvalidOperationException("Order not found");

        order.Status = status;
        order.UpdatedAt = DateTime.UtcNow;

        if (status == OrderStatus.Delivered)
            order.ActualDeliveryDate = DateTime.UtcNow;

        await _context.SaveChangesAsync();
    }
}
```

#### Delivery Service

```csharp
public class DeliveryService
{
    private readonly AppDbContext _context;

    public async Task<Delivery> AssignDeliveryAsync(int orderId)
    {
        // Find nearby delivery partner
        var order = await _context.Orders
            .Include(o => o.DeliveryAddress)
            .FirstOrDefaultAsync(o => o.OrderId == orderId);

        if (order == null)
            throw new InvalidOperationException("Order not found");

        var farmLocation = await _context.Farmers
            .FirstOrDefaultAsync(f => f.FarmerId == order.FarmerId);

        // Find nearest available delivery partner
        var nearestPartner = await _context.DeliveryPartners
            .Where(dp => dp.Status == DeliveryPartnerStatus.Available)
            .OrderBy(dp => CalculateDistance(
                farmLocation.Latitude, farmLocation.Longitude,
                dp.CurrentLatitude, dp.CurrentLongitude))
            .FirstOrDefaultAsync();

        if (nearestPartner == null)
            throw new InvalidOperationException("No delivery partners available");

        var delivery = new Delivery
        {
            OrderId = orderId,
            DeliveryPartnerId = nearestPartner.DeliveryPartnerId,
            PickupAddressId = (int)farmLocation.FarmerId, // Assuming farm location as address
            DeliveryAddressId = order.DeliveryAddressId,
            Status = DeliveryStatus.Assigned,
            AssignedAt = DateTime.UtcNow,
            EstimatedDeliveryTime = DateTime.UtcNow.AddMinutes(45),
            CreatedAt = DateTime.UtcNow
        };

        nearestPartner.Status = DeliveryPartnerStatus.OnDelivery;
        _context.Deliveries.Add(delivery);
        await _context.SaveChangesAsync();

        return delivery;
    }

    public async Task UpdateDeliveryLocationAsync(int deliveryId, 
        double latitude, double longitude)
    {
        var delivery = await _context.Deliveries.FindAsync(deliveryId);
        if (delivery == null)
            throw new InvalidOperationException("Delivery not found");

        delivery.CurrentLatitude = latitude;
        delivery.CurrentLongitude = longitude;
        delivery.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
    }

    private double CalculateDistance(double lat1, double lon1, 
        double lat2, double lon2)
    {
        const double R = 6371;
        var dLat = (lat2 - lat1) * Math.PI / 180;
        var dLon = (lon2 - lon1) * Math.PI / 180;
        var a = Math.Sin(dLat / 2) * Math.Sin(dLat / 2) +
                Math.Cos(lat1 * Math.PI / 180) * Math.Cos(lat2 * Math.PI / 180) *
                Math.Sin(dLon / 2) * Math.Sin(dLon / 2);
        var c = 2 * Math.Asin(Math.Sqrt(a));
        return R * c;
    }
}
```

### 4. API Controller Examples

#### Authentication Controller

```csharp
[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly AuthService _authService;

    [HttpPost("register")]
    public async Task<IActionResult> Register(RegisterRequest request)
    {
        var (success, message, user) = await _authService.RegisterAsync(
            request.Email, request.Phone, request.Password,
            request.FirstName, request.LastName, 
            Enum.Parse<UserRole>(request.Role));

        if (!success)
            return BadRequest(new { message });

        return Ok(new { user.UserId, user.Email, message });
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginRequest request)
    {
        var (success, token, user) = await _authService.LoginAsync(
            request.Email, request.Password);

        if (!success)
            return Unauthorized(new { message = "Invalid credentials" });

        return Ok(new { token, user.UserId, user.Role });
    }
}
```

#### Products Controller

```csharp
[ApiController]
[Route("api/[controller]")]
public class ProductsController : ControllerBase
{
    private readonly ProductService _productService;

    [HttpGet]
    public async Task<IActionResult> GetProducts(
        [FromQuery] string category,
        [FromQuery] int? maxPrice,
        [FromQuery] double? latitude,
        [FromQuery] double? longitude)
    {
        if (!string.IsNullOrEmpty(category))
        {
            var categoryEnum = Enum.Parse<ProductCategory>(category);
            var products = await _productService.GetProductsByCategoryAsync(categoryEnum);
            return Ok(new { data = products, total = products.Count });
        }

        var searchProducts = await _productService.SearchProductsAsync(
            "", maxPrice, latitude, longitude);
        return Ok(new { data = searchProducts, total = searchProducts.Count });
    }

    [HttpGet("search")]
    public async Task<IActionResult> SearchProducts(
        [FromQuery] string term,
        [FromQuery] int? maxPrice)
    {
        var products = await _productService.SearchProductsAsync(term, maxPrice);
        return Ok(new { data = products, total = products.Count });
    }

    [HttpPost]
    [Authorize]
    public async Task<IActionResult> AddProduct([FromBody] CreateProductRequest request)
    {
        var farmerId = int.Parse(User.FindFirst("userId").Value);

        var product = new Product
        {
            ProductName = request.ProductName,
            Category = Enum.Parse<ProductCategory>(request.Category),
            Description = request.Description,
            BasePrice = request.Price,
            UnitType = Enum.Parse<UnitType>(request.UnitType),
            StockQuantity = request.Stock,
            MinimumOrderQuantity = request.MinimumOrder
        };

        var createdProduct = await _productService.AddProductAsync(farmerId, product);
        return CreatedAtAction(nameof(GetProducts), new { id = createdProduct.ProductId }, createdProduct);
    }
}
```

### 5. Database Initialization

#### Seed Initial Data

```csharp
public static class DbInitializer
{
    public static void Initialize(AppDbContext context)
    {
        context.Database.EnsureCreated();

        // Seed categories
        if (!context.Set<Product>().Any())
        {
            var categories = new[]
            {
                new { Category = "Vegetables", Icon = "🥬" },
                new { Category = "Fruits", Icon = "🍎" },
                new { Category = "Grains", Icon = "🌾" },
                new { Category = "Dairy", Icon = "🥛" },
                new { Category = "Spices", Icon = "🌶️" }
            };

            // Add seed data here
        }

        context.SaveChanges();
    }
}
```

---

## Deployment Instructions

### Docker Setup

Create `Dockerfile`:
```dockerfile
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS base
WORKDIR /app
EXPOSE 80

FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY ["Farm2U/Farm2U.csproj", "Farm2U/"]
RUN dotnet restore "Farm2U/Farm2U.csproj"
COPY . .
WORKDIR "/src/Farm2U"
RUN dotnet build "Farm2U.csproj" -c Release -o /app/build

FROM build AS publish
RUN dotnet publish "Farm2U.csproj" -c Release -o /app/publish

FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .
ENTRYPOINT ["dotnet", "Farm2U.dll"]
```

### CI/CD with GitHub Actions

Create `.github/workflows/deploy.yml`:
```yaml
name: Deploy to Azure
on: [push]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Setup .NET
        uses: actions/setup-dotnet@v1
        with:
          dotnet-version: '8.0.x'
      - name: Restore
        run: dotnet restore
      - name: Build
        run: dotnet build --configuration Release
      - name: Test
        run: dotnet test
      - name: Deploy
        run: dotnet publish -c Release -o ./publish
```

---

## Next Steps for Implementation

1. **Setup Development Environment** (Day 1-2)
   - Clone repository
   - Install dependencies
   - Configure database connection

2. **Implement Core Services** (Week 1-2)
   - Authentication service
   - Product service
   - Order service
   - Payment integration

3. **Create API Endpoints** (Week 2-3)
   - Auth endpoints
   - Product CRUD
   - Order management
   - Delivery tracking

4. **Build UI Pages** (Week 3-4)
   - Already created (see Pages folder)
   - Connect to APIs
   - Add real data binding

5. **Testing & QA** (Week 4-5)
   - Unit tests
   - Integration tests
   - User acceptance testing

6. **Deployment** (Week 5-6)
   - Azure/AWS setup
   - Database migration
   - Production deployment

---

## Support & Contact

For questions or issues, contact the development team or refer to the full ARCHITECTURE.md documentation.

