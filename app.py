from flask import Flask, render_template, request, jsonify, session
from datetime import datetime
import json
import os

app = Flask(__name__)
app.secret_key = 'your-secret-key-change-this-in-production'

# Sample product data (in a real app, this would be from a database)
PRODUCTS = {
    1: {
        'id': 1,
        'name': "Nike Air Force 1 '07",
        'price': 90.00,
        'original_price': 120.00,
        'description': 'The radiance lives on in the Nike Air Force 1 \'07, the basketball original that puts a fresh spin on what you know best: durably stitched overlays, clean finishes and the perfect amount of flash to make you shine.',
        'brand': 'Nike',
        'category': 'Sneakers',
        'rating': 4.5,
        'reviews_count': 324,
        'images': [
            'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500',
            'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500',
            'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=500',
            'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=500'
        ],
        'colors': ['white', 'black', 'red'],
        'sizes': ['7', '8', '9', '10', '11', '12'],
        'features': [
            'Free shipping on orders over $50',
            '30-day return policy',
            'Authentic Nike product',
            '1-year warranty'
        ],
        'specifications': {
            'Material': 'Leather and synthetic',
            'Sole': 'Rubber',
            'Type': 'Low-top sneakers',
            'Gender': 'Unisex',
            'Brand': 'Nike',
            'Model': 'Air Force 1 \'07'
        },
        'reviews': [
            {
                'author': 'John D.',
                'rating': 5,
                'text': 'Amazing quality and comfort. Perfect for everyday wear!',
                'date': '2024-10-15'
            },
            {
                'author': 'Sarah M.',
                'rating': 4,
                'text': 'Great shoes, true to size. Love the classic design.',
                'date': '2024-10-10'
            }
        ],
        'in_stock': True,
        'stock_quantity': 50
    }
}

@app.route('/')
def index():
    """Main product page"""
    product_id = request.args.get('product_id', 1, type=int)
    product = PRODUCTS.get(product_id)
    
    if not product:
        product = PRODUCTS[1]  # Default to first product
    
    # Initialize cart in session if it doesn't exist
    if 'cart' not in session:
        session['cart'] = []
    
    # Initialize wishlist in session if it doesn't exist
    if 'wishlist' not in session:
        session['wishlist'] = []
    
    return render_template('product.html', product=product)

@app.route('/api/cart', methods=['GET'])
def get_cart():
    """Get cart contents"""
    cart = session.get('cart', [])
    cart_total = sum(item['price'] * item['quantity'] for item in cart)
    cart_count = sum(item['quantity'] for item in cart)
    
    return jsonify({
        'cart': cart,
        'total': cart_total,
        'count': cart_count
    })

@app.route('/api/cart/add', methods=['POST'])
def add_to_cart():
    """Add item to cart"""
    data = request.get_json()
    
    # Validate required fields
    required_fields = ['product_id', 'name', 'price', 'color', 'size', 'quantity']
    for field in required_fields:
        if field not in data:
            return jsonify({'error': f'Missing field: {field}'}), 400
    
    product_id = data['product_id']
    product = PRODUCTS.get(product_id)
    
    if not product:
        return jsonify({'error': 'Product not found'}), 404
    
    # Check stock
    if not product['in_stock'] or product['stock_quantity'] < data['quantity']:
        return jsonify({'error': 'Insufficient stock'}), 400
    
    cart = session.get('cart', [])
    
    # Check if item with same properties already exists
    existing_item = None
    for item in cart:
        if (item['product_id'] == product_id and 
            item['color'] == data['color'] and 
            item['size'] == data['size']):
            existing_item = item
            break
    
    if existing_item:
        # Update quantity
        existing_item['quantity'] += data['quantity']
    else:
        # Add new item
        cart_item = {
            'id': len(cart) + 1,  # Simple ID generation
            'product_id': product_id,
            'name': data['name'],
            'price': float(data['price']),
            'color': data['color'],
            'size': data['size'],
            'quantity': data['quantity'],
            'image': product['images'][0],
            'added_at': datetime.now().isoformat()
        }
        cart.append(cart_item)
    
    session['cart'] = cart
    
    return jsonify({'message': 'Item added to cart successfully'})

@app.route('/api/cart/update', methods=['POST'])
def update_cart_item():
    """Update cart item quantity"""
    data = request.get_json()
    cart = session.get('cart', [])
    
    for item in cart:
        if item['id'] == data['item_id']:
            item['quantity'] = max(1, data['quantity'])  # Minimum quantity is 1
            break
    
    session['cart'] = cart
    return jsonify({'message': 'Cart updated successfully'})

@app.route('/api/cart/remove', methods=['POST'])
def remove_from_cart():
    """Remove item from cart"""
    data = request.get_json()
    cart = session.get('cart', [])
    
    cart = [item for item in cart if item['id'] != data['item_id']]
    session['cart'] = cart
    
    return jsonify({'message': 'Item removed from cart'})

@app.route('/api/cart/clear', methods=['POST'])
def clear_cart():
    """Clear entire cart"""
    session['cart'] = []
    return jsonify({'message': 'Cart cleared'})

@app.route('/api/wishlist/toggle', methods=['POST'])
def toggle_wishlist():
    """Toggle item in wishlist"""
    data = request.get_json()
    product_id = data['product_id']
    
    wishlist = session.get('wishlist', [])
    
    if product_id in wishlist:
        wishlist.remove(product_id)
        message = 'Removed from wishlist'
        in_wishlist = False
    else:
        wishlist.append(product_id)
        message = 'Added to wishlist'
        in_wishlist = True
    
    session['wishlist'] = wishlist
    
    return jsonify({
        'message': message,
        'in_wishlist': in_wishlist
    })

@app.route('/api/checkout', methods=['POST'])
def checkout():
    """Process checkout (simplified)"""
    cart = session.get('cart', [])
    
    if not cart:
        return jsonify({'error': 'Cart is empty'}), 400
    
    # Calculate totals
    subtotal = sum(item['price'] * item['quantity'] for item in cart)
    tax = subtotal * 0.08  # 8% tax
    shipping = 5.99 if subtotal < 50 else 0  # Free shipping over $50
    total = subtotal + tax + shipping
    
    # In a real application, you would:
    # 1. Validate payment information
    # 2. Process payment with payment gateway
    # 3. Update inventory
    # 4. Send confirmation email
    # 5. Create order record in database
    
    # For this demo, we'll just simulate a successful order
    order = {
        'order_id': f'ORD-{datetime.now().strftime("%Y%m%d-%H%M%S")}',
        'items': cart,
        'subtotal': subtotal,
        'tax': tax,
        'shipping': shipping,
        'total': total,
        'date': datetime.now().isoformat(),
        'status': 'confirmed'
    }
    
    # Clear cart after successful checkout
    session['cart'] = []
    
    return jsonify({
        'message': 'Order placed successfully!',
        'order': order
    })

@app.route('/api/products/<int:product_id>')
def get_product(product_id):
    """Get product details"""
    product = PRODUCTS.get(product_id)
    if not product:
        return jsonify({'error': 'Product not found'}), 404
    
    return jsonify(product)

@app.route('/api/products')
def get_products():
    """Get all products (for future catalog page)"""
    return jsonify(list(PRODUCTS.values()))

# Error handlers
@app.errorhandler(404)
def not_found(error):
    return render_template('error.html', 
                         error_code=404, 
                         error_message='Page not found'), 404

@app.errorhandler(500)
def internal_error(error):
    return render_template('error.html', 
                         error_code=500, 
                         error_message='Internal server error'), 500

if __name__ == '__main__':
    # Create templates directory if it doesn't exist
    if not os.path.exists('templates'):
        os.makedirs('templates')
    
    # Create static directory for CSS/JS if it doesn't exist
    if not os.path.exists('static'):
        os.makedirs('static')
        os.makedirs('static/css')
        os.makedirs('static/js')
    
    app.run(debug=True, host='0.0.0.0', port=5001)