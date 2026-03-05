import axios from "axios";
import dayjs from "dayjs";
import { useState } from "react";
import { formatMoney } from "../../utils/money";
import { DeliveryOptions } from "./DeliveryOptions";

export function OrderSummary({ cart, deliveryOptions, loadCart }) {
  const [editingId, setEditingId] = useState(null);
  const [newQty, setNewQty] = useState(1);

  return (
    <div className="order-summary">
      {cart.map((cartItem) => {
        const selectedDeliveryOption = deliveryOptions.find(
          (deliveryOption) => {
            return deliveryOption.id === cartItem.deliveryOptionId;
          },
        );

        const deleteCartItem = async () => {
          await axios.delete(`/api/cart-items/${cartItem.productId}`);
          await loadCart();
        };

        const startEdit = () => {
          setEditingId(cartItem.productId);
          setNewQty(cartItem.quantity);
        };

        const updateQuantity = async () => {
          await axios.put(`/api/cart-items/${cartItem.productId}`, {
            quantity: newQty,
          });
          setEditingId(null);
          await loadCart();
        };

        return (
          <div key={cartItem.productId} className="cart-item-container">
            <div className="delivery-date">
              Delivery date:{" "}
              {selectedDeliveryOption
                ? dayjs(selectedDeliveryOption.estimatedDeliveryTimeMs).format(
                    "dddd, MMMM D",
                  )
                : "Not selected"}
            </div>

            <div className="cart-item-details-grid">
              <img className="product-image" src={cartItem.product.image} />

              <div className="cart-item-details">
                <div className="product-name">{cartItem.product.name}</div>
                <div className="product-price">
                  {formatMoney(cartItem.product.priceCents)}
                </div>
                <div className="product-quantity">
                  {editingId === cartItem.productId ? (
                    <>
                      <input
                        type="number"
                        min="1"
                        value={newQty}
                        onChange={(e) => setNewQty(Number(e.target.value))}
                      />
                      <span
                        className="link-primary"
                        onClick={updateQuantity}
                        style={{ marginLeft: "8px" }}
                      >
                        Save
                      </span>
                    </>
                  ) : (
                    <>
                      <span>
                        Quantity:{" "}
                        <span className="quantity-label">
                          {cartItem.quantity}
                        </span>
                      </span>
                      <span
                        className="update-quantity-link link-primary"
                        onClick={startEdit}
                      >
                        Update
                      </span>
                    </>
                  )}
                  <span
                    className="delete-quantity-link link-primary"
                    onClick={deleteCartItem}
                  >
                    Delete
                  </span>
                </div>
              </div>

              <DeliveryOptions
                cartItem={cartItem}
                deliveryOptions={deliveryOptions}
                loadCart={loadCart}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
