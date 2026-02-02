export interface CartItem {
    id: number;
    name: string;
    price: number;
    quantity: number;
    image: string;
}

export const getCart = (): CartItem[] => {
    if (typeof window === 'undefined') return [];
    const saved = localStorage.getItem('ls_cart');
    return saved ? JSON.parse(saved) : [];
};

export const addToCart = (product: any, quantity: number = 1) => {
    if (typeof window === 'undefined') return;
    const cart = getCart();
    const existing = cart.find(item => item.id === product.id);

    if (existing) {
        existing.quantity += quantity;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: quantity,
            image: product.image || product.image_url
        });
    }

    localStorage.setItem('ls_cart', JSON.stringify(cart));
    // Dispatch a custom event to notify other components
    window.dispatchEvent(new Event('cart-updated'));
};

export const clearCart = () => {
    if (typeof window === 'undefined') return;
    localStorage.removeItem('ls_cart');
    window.dispatchEvent(new Event('cart-updated'));
};

export const removeFromCart = (productId: number) => {
    if (typeof window === 'undefined') return;
    const cart = getCart();
    const newCart = cart.filter(item => item.id !== productId);
    localStorage.setItem('ls_cart', JSON.stringify(newCart));
    window.dispatchEvent(new Event('cart-updated'));
};
