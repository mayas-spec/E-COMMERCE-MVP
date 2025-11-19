# 🛒 E-Commerce MVP - Product Page

A modern, responsive e-commerce product page built with **Python Flask** backend and vanilla JavaScript frontend. This application demonstrates core e-commerce functionality including product display, shopping cart management, wishlist, and checkout process.

![E-Commerce MVP Screenshot](https://via.placeholder.com/800x400/2563eb/ffffff?text=E-Commerce+Product+Page)

## ✨ Features

### 🎯 Core E-Commerce Functionality

- **Product Display**: Detailed product information with multiple images
- **Shopping Cart**: Add, remove, and update quantities with real-time totals
- **Wishlist**: Save products for later purchase
- **Checkout Process**: Complete order processing with tax and shipping calculation
- **Product Options**: Color and size selection with visual feedback
- **Image Gallery**: Interactive product images with zoom effect

### 🐍 Python Flask Backend

- **RESTful API**: Clean API endpoints for all e-commerce operations
- **Session Management**: Server-side cart and wishlist storage
- **Input Validation**: Comprehensive data validation and error handling
- **Stock Management**: Inventory tracking and stock validation
- **Order Processing**: Tax calculation, shipping logic, and order generation

### 🎨 Modern UI/UX

- **Responsive Design**: Mobile-first approach with breakpoints for all devices
- **Interactive Elements**: Smooth animations and hover effects
- **Intuitive Navigation**: User-friendly interface with clear visual hierarchy
- **Real-time Updates**: Dynamic cart updates without page refresh
- **Professional Styling**: Modern design with consistent color scheme

## 🚀 Quick Start

### Prerequisites

- Python 3.7 or higher
- pip (Python package manager)

### Installation

1. **Clone or download the project**:

   ```bash
   cd "E-COMMERCE MVP"
   ```

2. **Install dependencies**:

   ```bash
   pip install -r requirements.txt
   ```

   _Or using python3:_

   ```bash
   python3 -m pip install -r requirements.txt
   ```

3. **Run the application**:

   ```bash
   python app.py
   ```

   _Or using python3:_

   ```bash
   python3 app.py
   ```

4. **Open your browser** and navigate to:
   ```
   http://localhost:5000
   ```

## 📁 Project Structure

```
E-COMMERCE MVP/
├── app.py                  # Main Flask application
├── requirements.txt        # Python dependencies
├── README.md              # Project documentation
├── index.html             # Static HTML (for reference)
├── templates/
│   └── product.html       # Flask Jinja2 template
└── static/
    ├── css/
    │   └── styles.css     # Application styles
    └── js/
        └── script.js      # Frontend JavaScript
```

## 🛠️ API Endpoints

### Product Endpoints

| Method | Endpoint             | Description          |
| ------ | -------------------- | -------------------- |
| `GET`  | `/`                  | Main product page    |
| `GET`  | `/api/products`      | Get all products     |
| `GET`  | `/api/products/<id>` | Get specific product |

### Cart Management

| Method | Endpoint           | Description                  |
| ------ | ------------------ | ---------------------------- |
| `GET`  | `/api/cart`        | Get cart contents and totals |
| `POST` | `/api/cart/add`    | Add item to cart             |
| `POST` | `/api/cart/update` | Update item quantity         |
| `POST` | `/api/cart/remove` | Remove item from cart        |
| `POST` | `/api/cart/clear`  | Clear entire cart            |

### Wishlist & Checkout

| Method | Endpoint               | Description              |
| ------ | ---------------------- | ------------------------ |
| `POST` | `/api/wishlist/toggle` | Add/remove from wishlist |
| `POST` | `/api/checkout`        | Process order            |

## 🧪 Usage Examples

### Adding Item to Cart

```javascript
// Frontend JavaScript
const cartItem = {
  product_id: 1,
  name: "Nike Air Force 1 '07",
  price: 90.0,
  color: "white",
  size: "9",
  quantity: 1,
};

fetch("/api/cart/add", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(cartItem),
});
```

### Python Flask Route Example

```python
@app.route('/api/cart/add', methods=['POST'])
def add_to_cart():
    data = request.get_json()

    # Validate product and stock
    product = PRODUCTS.get(data['product_id'])
    if not product or product['stock_quantity'] < data['quantity']:
        return jsonify({'error': 'Insufficient stock'}), 400

    # Add to session cart
    cart = session.get('cart', [])
    cart.append(data)
    session['cart'] = cart

    return jsonify({'message': 'Item added successfully'})
```

## 🎨 Key Features Breakdown

### 1. Product Display

- **Dynamic Data**: Product information rendered from Python backend
- **Image Gallery**: Multiple product images with thumbnail navigation
- **Product Options**: Interactive color and size selection
- **Pricing**: Real-time price calculations with discounts

### 2. Shopping Cart

- **Session Storage**: Cart persists across page refreshes
- **Real-time Updates**: Instant quantity and total updates
- **Stock Validation**: Prevents overselling with inventory checks
- **User Feedback**: Success/error messages for all actions

### 3. Checkout Process

- **Tax Calculation**: Automatic 8% tax calculation
- **Shipping Logic**: Free shipping over $50, otherwise $5.99
- **Order Generation**: Unique order IDs with timestamps
- **Order Summary**: Complete order details before confirmation

## 🔧 Customization

### Adding New Products

Edit the `PRODUCTS` dictionary in `app.py`:

```python
PRODUCTS = {
    2: {
        'id': 2,
        'name': 'Your Product Name',
        'price': 99.99,
        'original_price': 129.99,
        'description': 'Product description...',
        'images': ['image_url_1', 'image_url_2'],
        'colors': ['red', 'blue', 'green'],
        'sizes': ['S', 'M', 'L', 'XL'],
        # ... more product data
    }
}
```

### Styling Modifications

Customize the appearance by editing `static/css/styles.css`:

- Colors: Update CSS custom properties
- Layout: Modify grid and flexbox properties
- Responsive: Adjust media query breakpoints

### Adding Features

Extend functionality by:

1. Adding new API endpoints in `app.py`
2. Creating corresponding frontend functions in `static/js/script.js`
3. Updating the template in `templates/product.html`

## 🌐 Browser Support

- ✅ Chrome (recommended)
- ✅ Firefox
- ✅ Safari
- ✅ Edge
- ✅ Mobile browsers

## 📱 Responsive Design

The application is fully responsive with breakpoints at:

- **Desktop**: 1200px+
- **Tablet**: 768px - 1199px
- **Mobile**: Below 768px

## 🔒 Security Features

- **Input Validation**: Server-side validation for all inputs
- **Session Security**: Flask secure session management
- **XSS Protection**: Proper data sanitization
- **CSRF**: Ready for CSRF token integration

## 🚀 Production Deployment

For production deployment, consider:

1. **Environment Variables**:

   ```python
   app.secret_key = os.environ.get('SECRET_KEY')
   ```

2. **Database Integration**:

   - Replace in-memory data with PostgreSQL/MySQL
   - Add user authentication and profiles

3. **Payment Processing**:

   - Integrate Stripe, PayPal, or similar payment gateway

4. **Hosting Options**:
   - Heroku, DigitalOcean, AWS, or similar platforms

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📧 Contact

For questions, suggestions, or support, please open an issue on the repository.

---

**Built with ❤️ using Python Flask, HTML5, CSS3, and JavaScript**
