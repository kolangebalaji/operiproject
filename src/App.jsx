"use client";

import { useEffect, useState } from "react";
import Search from "./components/search";
import Card from "./components/item";
import CartBox from "./components/cartbox";
import { convertQty, normalizeUnit } from "./utils/units";
import ToggleButton from "./components/Toggle";

const API_BASE = "http://192.168.0.159:8080";
const API_ROOT = `${API_BASE}/operi`;

export default function App() {
  const [search, setSearch] = useState("");
  const [allProducts, setAllProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [activeTab, setActiveTab] = useState("All Items");
  const [requestMode,SetrequestMode] = useState(true);

   const switchTo = () => {
    SetrequestMode(prevMode => !prevMode);
  };

  useEffect(() => {
    const fetchData = () => {
      fetch(`${API_ROOT}/Data`)
        .then((res) => res.json())
        .then((data) => setAllProducts(data.items ?? []))
        .catch(() => setAllProducts([]));
    };
    fetchData();

    setInterval(fetchData(),10000)
    return () => clearInterval(intervalId);

  }, []);

  const dbCategories = [];
  for (const product of allProducts) {
    const category = String(product.category || "").trim();
    if (!category) continue;
    const alreadyExists = dbCategories.some(
      (existing) => existing.toLowerCase() === category.toLowerCase()
    );
    if (!alreadyExists) dbCategories.push(category);
  }
  const categories = ["All Items", ...dbCategories];

  useEffect(() => {
    if (activeTab !== "All Items" && !categories.includes(activeTab)) {
      setActiveTab("All Items");
    }
  }, [activeTab, categories]);

  function sendData(currentCart) {
    const normalizedCart = currentCart.map((entry) => {
      const product = allProducts.find((p) => p.item_id === entry.item_id);
      const baseUnit = normalizeUnit(product?.unit || entry.unit || "kg");
      const qtyInBaseUnit = convertQty(
        Number(entry.qty),
        normalizeUnit(entry.unit || baseUnit),
        baseUnit
      );
      return { ...entry, qty: qtyInBaseUnit, unit: baseUnit };
    });

    fetch(`${API_ROOT}/Submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(normalizedCart),
    })
      .then((res) => res.json())
      .then(() => {
        setAllProducts((prev) =>
          prev.map((p) => {
            const ci = normalizedCart.find((c) => c.item_id === p.item_id);
            if (!ci) return p;
            const nextQty = Math.max(0, (p.available_qty ?? 0) - ci.qty);
            return { ...p, available_qty: nextQty };
          })
        );
      })
      .catch(() => {});
  }

    function sendRequest(currentCart) {
    const normalizedCart = currentCart.map((entry) => {
      const product = allProducts.find((p) => p.item_id === entry.item_id);
      const baseUnit = normalizeUnit(product?.unit || entry.unit || "kg");
      const qtyInBaseUnit = convertQty(
        Number(entry.qty),
        normalizeUnit(entry.unit || baseUnit),
        baseUnit
      );
      return { ...entry, qty: qtyInBaseUnit, unit: baseUnit };
    });

    fetch(`${API_ROOT}/RequestAcceptor`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(normalizedCart),
    })
      .then((res) => res.json())
      .then(() => {
        setAllProducts((prev) =>
          prev.map((p) => {
            const ci = normalizedCart.find((c) => c.item_id === p.item_id);
            if (!ci) return p;
            const nextQty = Math.max(0, (p.available_qty ?? 0) - ci.qty);
            return { ...p, available_qty: nextQty };
          })
        );
      })
      .catch(() => {});
  }

  const filteredProducts = allProducts.filter((product) => {
    const productCategory = String(product.category || "").trim().toLowerCase();
    const selectedCategory = String(activeTab || "").trim().toLowerCase();
    const categoryMatch =
      activeTab === "All Items" || productCategory === selectedCategory;
    const searchMatch =
      !search ||
      product.item_name?.toLowerCase().includes(search.trim().toLowerCase());
    return categoryMatch && searchMatch;
  });

  const updateCartQty = (item, change, sourceUnit) => {
    setCart((prevCart) => {
      const existing = prevCart.find((ci) => ci.item_id === item.item_id);
      const selectedUnit = normalizeUnit(sourceUnit || item.unit || "kg");

      if (existing) {
        const existingUnit = normalizeUnit(existing.unit || item.unit || "kg");
        const qtyInSelectedUnit = convertQty(
          Number(existing.qty),
          existingUnit,
          selectedUnit
        );
        const nextQty = qtyInSelectedUnit + Number(change);
        return prevCart
          .map((ci) =>
            ci.item_id === item.item_id
              ? { ...ci, qty: nextQty, unit: selectedUnit }
              : ci
          )
          .filter((ci) => ci.qty > 0);
      }

      if (change > 0) {
        return [
          ...prevCart,
          {
            ...item,
            unit: selectedUnit,
            qty: change,
            cart_image: buildImageUrl(item.image_path),
          },
        ];
      }

      return prevCart;
    });
  };
  const setCartQty = (item, nextQty, sourceUnit) => {
    const selectedUnit = normalizeUnit(sourceUnit || item.unit || "kg");
    const qtyValue = Number(nextQty);
    if (!Number.isFinite(qtyValue)) return;

    setCart((prevCart) => {
      const existing = prevCart.find((ci) => ci.item_id === item.item_id);

      if (qtyValue <= 0) {
        return prevCart.filter((ci) => ci.item_id !== item.item_id);
      }

      if (existing) {
        return prevCart.map((ci) =>
          ci.item_id === item.item_id
            ? { ...ci, qty: qtyValue, unit: selectedUnit }
            : ci
        );
      }

      return [
        ...prevCart,
        {
          ...item,
          unit: selectedUnit,
          qty: qtyValue,
          cart_image: buildImageUrl(item.image_path),
        },
      ];
    });
  };

  const buildImageUrl = (photoPath) => {
    return "http://192.168.0.159:8080/operi/operi_assets/"+photoPath
  };

  const removeFromCartById = (itemId, sourceUnit) => {
    const product = allProducts.find((p) => p.item_id === itemId);
    if (!product) return;
    updateCartQty(product, -1, sourceUnit);
  };

  const totalSelected = cart.length;
  return (
    <div
      className={`min-h-screen px-4 pb-32 pt-6 max-[1024px]:pb-28 max-[640px]:px-2 max-[640px]:pb-36 max-[640px]:pt-3 ${
        requestMode ? "bg-slate-200 text-slate-900" : "bg-red-900 text-white"
      } transition-colors duration-300`}
    >
      <div className="mx-auto w-full max-w-[1500px] rounded-[18px] border border-slate-300 bg-slate-100 p-4 shadow-[0_12px_32px_rgba(43,52,69,0.08)] max-[1024px]:p-3 max-[640px]:rounded-[12px] max-[640px]:p-2.5">
        <div className="mx-auto w-full flex justify-between gap-4 max-w-[560px] max-[980px]:max-w-none">
          <Search search={search} SetSearch={setSearch} />
          <ToggleButton SetrequestMode={SetrequestMode} requestMode={requestMode} cart={cart} setCart={setCart}/>
        </div>

        <section className="mt-3 min-h-[620px] rounded-md border border-slate-300 bg-slate-50 p-2.5 max-[1024px]:min-h-[520px] max-[640px]:min-h-[360px] max-[640px]:p-2">
          <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveTab(cat)}
                className={`shrink-0 cursor-pointer rounded-lg border px-3 py-1.5 text-[13px] font-semibold max-[640px]:px-2.5 max-[640px]:py-1 max-[640px]:text-[12px] ${
                  activeTab === cat
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-300 bg-slate-100 text-slate-600"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {filteredProducts.length === 0 ? (
            <div className="flex min-h-[360px] items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-100 p-6 text-center max-[640px]:min-h-[280px] max-[640px]:p-4">
              <div>
                <p className="m-0 text-[22px] font-bold text-slate-700 max-[640px]:text-[18px]">Nothing Found</p>
                <p className="m-0 mt-2 text-[14px] text-slate-500 max-[640px]:text-[13px]">
                  Try a different search or category.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 min-[520px]:grid-cols-2 min-[860px]:grid-cols-3 min-[1180px]:grid-cols-4 min-[1450px]:grid-cols-5">
              {filteredProducts.map((product) => (
                <Card
                requestMode={requestMode}
                  key={product.item_id}
                  item={{
                    id: product.item_id,
                    src: buildImageUrl(product.image_path),
                    alt: product.item_name,
                    title: product.item_name,
                    category: product.category,
                    stockLabel: `${product.available_qty} ${product.unit || ""}`.trim(),
                    unit: product.unit || "kg",
                    availableQty: product.available_qty,
                    grayscale: Number(product.available_qty) <= 0,
                    raw: product,
                  }}
                  cartItems={cart.map((entry) => ({
                    id: entry.item_id,
                    quantity: entry.qty,
                    unit: entry.unit,
                  }))}
                  onAddToCart={(cardItem, selectedUnit) => {
                    if (cardItem?.raw) {
                      updateCartQty(cardItem.raw, 1, selectedUnit);
                    }
                  }}
                  onRemoveFromCart={removeFromCartById}
                  onSetCartQty={(cardItem, nextQty, selectedUnit) => {
                    if (cardItem?.raw) {
                      setCartQty(cardItem.raw, nextQty, selectedUnit);
                    }
                  }}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      <CartBox
        cart={cart}
        setCart={setCart}
        sendData={sendData}
        totalItems={totalSelected}
        requestMode={requestMode}
        sendRequest={sendRequest}
      />
    </div>
  );
}
