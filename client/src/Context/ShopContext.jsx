import React, { createContext, useEffect, useState } from "react";

export const ShopContext = createContext(null);

const getDefaultCart = () => {
  return {};
};

const ShopContextProvider = (props) => {
  const [all_product, setAll_Product] = useState(() => {
    const local = localStorage.getItem("all_product");
    if (local) {
      try {
        const parsed = JSON.parse(local);
        if (
          Array.isArray(parsed) &&
          parsed.length === 1 &&
          Array.isArray(parsed[0])
        ) {
          return parsed[0];
        }
        return parsed;
      } catch {
        return [];
      }
    }
    return [];
  });

  const [cartItems, setCartItems] = useState(() => {
    if (!localStorage.getItem("auth-token")) {
      const localCart = localStorage.getItem("cart-items");
      if (localCart) {
        try {
          return JSON.parse(localCart);
        } catch {
          return getDefaultCart();
        }
      }
    }
    return getDefaultCart();
  });

  // ✅ Fetch products (patterns + sarees) and normalize IDs
  useEffect(() => {
    const fetchProducts = async () => {
      if (!localStorage.getItem("all_product")) {
        try {
          const res = await fetch(
            `${process.env.REACT_APP_BACKEND_URL}/api/products/all`
          );
          const products = await res.json();

          // normalize all products to have _id and id
          const all = products.map((p) => ({
            ...p,
            _id: p._id || p.sareeId || p.id,
            id: p._id || p.sareeId || p.id,
            sizes: p.sizes || ["NA"],
          }));

          setAll_Product(all);
          localStorage.setItem("all_product", JSON.stringify(all));
        } catch (error) {
          console.error("Error fetching products:", error);
        }
      }
    };

    fetchProducts();
  }, []);

  // ✅ Add to Cart
  const addToCart = async (itemId, size = "NA", productData) => {
    if (!itemId) {
      alert("Invalid product.");
      return;
    }

    size = size || "NA";
    const key = `${itemId}_${size}`;

    // Add product to all_product if missing
    if (productData) {
      setAll_Product((prev) => {
        const exists = prev.find(
          (p) => String(p._id || p.id) === String(itemId)
        );
        if (!exists) {
          const updated = [
            ...prev,
            {
              ...productData,
              _id: productData._id || productData.sareeId || productData.id,
              id: productData._id || productData.sareeId || productData.id,
              sizes: productData.sizes || ["NA"],
            },
          ];
          localStorage.setItem("all_product", JSON.stringify(updated));
          return updated;
        }
        return prev;
      });
    }

    // ✅ Update local cart
    if (!localStorage.getItem("auth-token")) {
      setCartItems((prev) => {
        const updated = {
          ...prev,
          [key]: prev[key]
            ? { ...prev[key], quantity: prev[key].quantity + 1 }
            : { id: itemId, size, quantity: 1 },
        };
        localStorage.setItem("cart-items", JSON.stringify(updated));
        return updated;
      });
    } else {
      // Server-side cart logic
      try {
        await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/cart/add`, {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            "auth-token": localStorage.getItem("auth-token"),
          },
          body: JSON.stringify({ itemId, size }),
        });

        const cartResponse = await fetch(
          `${process.env.REACT_APP_BACKEND_URL}/api/cart/get`,
          {
            method: "GET",
            headers: {
              Accept: "application/json",
              "Content-Type": "application/json",
              "auth-token": localStorage.getItem("auth-token"),
            },
          }
        );

        const cartData = await cartResponse.json();
        setCartItems(cartData);
      } catch (error) {
        console.error("Error adding to cart:", error);
      }
    }
  };

  // ✅ Remove from Cart
  const removeFromCart = async (itemId, size = "NA") => {
    const key = `${itemId}_${size}`;
    if (!localStorage.getItem("auth-token")) {
      setCartItems((prev) => {
        if (!prev[key]) return prev;
        const newQty = prev[key].quantity - 1;
        const updated =
          newQty <= 0
            ? (({ [key]: _, ...rest }) => rest)(prev)
            : { ...prev, [key]: { ...prev[key], quantity: newQty } };
        localStorage.setItem("cart-items", JSON.stringify(updated));
        return updated;
      });
    } else {
      try {
        await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/cart/remove`, {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            "auth-token": localStorage.getItem("auth-token"),
          },
          body: JSON.stringify({ itemId, size }),
        });

        const cartResponse = await fetch(
          `${process.env.REACT_APP_BACKEND_URL}/api/cart/get`,
          {
            method: "GET",
            headers: {
              Accept: "application/json",
              "Content-Type": "application/json",
              "auth-token": localStorage.getItem("auth-token"),
            },
          }
        );

        const cartData = await cartResponse.json();
        setCartItems(cartData);
      } catch (error) {
        console.error("Error removing from cart:", error);
      }
    }
  };

  // ✅ Cart totals
  const getTotalCartAmount = () => {
    let totalAmount = 0;
    for (const key in cartItems) {
      const cartItem = cartItems[key];
      if (cartItem && cartItem.quantity > 0) {
        const itemInfo = all_product.find(
          (p) => String(p._id || p.id) === String(cartItem.id)
        );
        if (!itemInfo) continue;
        totalAmount +=
          cartItem.quantity * (itemInfo.price || itemInfo.new_price);
      }
    }
    return totalAmount;
  };

  const getTotalCartItems = () => {
    let totalItem = 0;
    for (const key in cartItems) {
      if (cartItems[key] && cartItems[key].quantity > 0)
        totalItem += cartItems[key].quantity;
    }
    return totalItem;
  };

  const clearCart = async () => {
    setCartItems({});
    localStorage.removeItem("cart-items");

    if (localStorage.getItem("auth-token")) {
      await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/cart/clear`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          "auth-token": localStorage.getItem("auth-token"),
        },
      });
    }
  };

  const contextValue = {
    getTotalCartItems,
    getTotalCartAmount,
    all_product,
    cartItems,
    addToCart,
    removeFromCart,
    clearCart,
  };

  return (
    <ShopContext.Provider value={contextValue}>
      {props.children}
    </ShopContext.Provider>
  );
};

export default ShopContextProvider;
