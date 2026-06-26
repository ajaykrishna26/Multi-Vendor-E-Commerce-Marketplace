import React from "react";
export default function CartItem({item}){return <div>{item?.product?.name || 'Item'}</div>}
