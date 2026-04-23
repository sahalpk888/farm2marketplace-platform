import React from 'react'

const DeliveryRow = ({ delivery, index }) => {
  return (
     <tr className="hover:bg-gray-100">
      <td className="px-14 py-2 border">{index + 1}</td>
      <td className="px-14 py-2 border">{delivery.item}</td>
      <td className="px-14 py-2 border">{delivery.pickup}</td>
      <td className="px-14 py-2 border">{delivery.destination}</td>
      <td className="px-14 py-2 border">{delivery.price}</td>
      <td
        className={`px-14 py-2 border  text-white ${
          delivery.status === "Accept" ? "bg-green-600" : "bg-red-600"
        }`}
      >
        {delivery.status}
      </td>
    </tr>
  )
}

export default DeliveryRow