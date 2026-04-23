import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { useAppContext } from '../../context/AppContext'
import socket from '../User/Socket' // adjust path if needed

const CATEGORY_EMOJI = { Fruit: '🍎', Vegetable: '🥦', Grain: '🌾' }

const STATUS_CONFIG = {

  ACCEPTED:  { label: 'WAITING'  },
  ONGOING:   { label: 'Ongoing'   },
  COMPLETED: { label: 'Completed' },
  CANCELLED: { label: 'Cancelled' },
}

const TABS = ['ALL', 'ACCEPTED', 'ONGOING', 'COMPLETED', 'CANCELLED']

const TAB_ACTIVE = {
  ALL:       'border-slate-900 text-slate-900',
  PLACED:    'border-amber-500 text-amber-600',
  TRY:       'border-red-500 text-orange-600',
  ACCEPTED:  'border-blue-500 text-blue-600',
  ONGOING:   'border-violet-500 text-violet-600',
  COMPLETED: 'border-emerald-500 text-emerald-600',
  CANCELLED: 'border-red-500 text-red-500',
}

const BADGE_CLASS = {
  PLACED:    'bg-amber-100 text-amber-700 border border-amber-200',
  ONGOING:   'bg-violet-100 text-violet-700 border border-violet-200',
  COMPLETED: 'bg-emerald-100 text-emerald-700 border border-emerald-200',
  CANCELLED: 'bg-red-100 text-red-600 border border-red-200',
}

// StatusCell: renders the status column content based on current status
const StatusCell = ({ order, onConnect, isConnecting }) => {
  const { status } = order

  // ACCEPTED → show Connect Driver button
  if (status === 'ACCEPTED' || status === 'TRY') {
    return (
      <button
        onClick={() => onConnect(order)}
        disabled={isConnecting}
        className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-all duration-150 whitespace-nowrap"
      >
        {isConnecting ? (
          <>
            <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
            Connecting...
          </>
        ) : (
          '🚗 Connect Driver'
        )}
      </button>
    )
  }

  // After clicking Connect Driver → waiting for driver
  if (status === 'WAITING') {
    return (
      <span className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-600 border border-amber-200 text-xs font-bold px-3 py-1.5 rounded-lg whitespace-nowrap">
        ⏳ Waiting for Driver
      </span>
    )
  }

  // ONGOING → driver accepted, no button
  if (status === 'ONGOING') {
    return (
      <span className="inline-flex items-center gap-1.5 bg-violet-50 text-violet-600 border border-violet-200 text-xs font-bold px-3 py-1.5 rounded-lg whitespace-nowrap">
        🚚 Ongoing
      </span>
    )
  }

  // COMPLETED
  if (status === 'COMPLETED') {
    return (
      <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-600 border border-emerald-200 text-xs font-bold px-3 py-1.5 rounded-lg whitespace-nowrap">
        ✅ Completed
      </span>
    )
  }

  // CANCELLED
  if (status === 'CANCELLED') {
    return (
      <span className="inline-flex items-center gap-1.5 bg-red-50 text-red-500 border border-red-200 text-xs font-bold px-3 py-1.5 rounded-lg whitespace-nowrap">
        ✕ Cancelled
      </span>
    )
  }

  // PLACED / fallback
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${BADGE_CLASS[status] || 'bg-gray-100 text-gray-500 border border-gray-200'}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {STATUS_CONFIG[status]?.label || status}
    </span>
  )
}

const Seller_History = () => {
  const { userDetails } = useAppContext()

  const [orders, setOrders] = useState([])
  const [ordersLoading, setOrdersLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeTab, setActiveTab] = useState('ALL')
  const [connectingIds, setConnectingIds] = useState(new Set())

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setOrdersLoading(true)
        setError(null)
        const resp = await axios.get(`${import.meta.env.VITE_API_URL}/api/seller/userhistory`, {
          withCredentials: true,
        })
        setOrders(resp.data || [])
      } catch (err) {
        console.log(err)
        setError('Failed to load order history')
      } finally {
        setOrdersLoading(false)
      }
    }
    fetchOrders()
  }, [])

  const handleConnectDriver = (order) => {
    // Show spinner
    setConnectingIds(prev => new Set([...prev, order._id]))

    // Emit socket
    socket.emit('ridePass', { orderId: order.orderId })

    // Optimistically set to WAITING so button changes to "Waiting for Driver"
    setOrders(prev =>
      prev.map(o => o._id === order._id ? { ...o, status: 'WAITING' } : o)
    )

    // Clear spinner
    setConnectingIds(prev => {
      const next = new Set(prev)
      next.delete(order._id)
      return next
    })
  }

  const filtered = activeTab === 'ALL'
    ? orders
    : orders.filter(o => o.status === activeTab)

  const countFor = (tab) =>
    tab === 'ALL' ? orders.length : orders.filter(o => o.status === tab).length

  // ── Loading ──
  if (ordersLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="w-9 h-9 border-4 border-slate-200 border-t-blue-500 rounded-full animate-spin" />
        <p className="text-slate-400 text-sm font-medium">Loading order history...</p>
      </div>
    )
  }

  // ── Error ──
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <span className="text-5xl">⚠️</span>
        <p className="text-red-500 font-semibold">{error}</p>
      </div>
    )
  }

  return (
    <div className="w-full bg-slate-50">

      {/* ── Header + Tabs ── */}
      <div className="bg-white border-b border-slate-100 shadow-sm px-7 pt-5 pb-0">
        <div className="mb-4">
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">
            📋 My Order History
          </h1>
          <p className="text-slate-400 text-xs mt-1">{orders.length} total orders</p>
        </div>

        {/* Tabs */}
        <div className="flex overflow-x-auto">
          {TABS.map(tab => {
            const count = countFor(tab)
            const isActive = activeTab === tab
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`
                  flex items-center gap-1.5 px-4 py-2.5
                  text-xs font-bold border-b-2 whitespace-nowrap
                  transition-all duration-150 hover:text-slate-700
                  ${isActive ? TAB_ACTIVE[tab] : 'border-transparent text-slate-400'}
                `}
                style={{ marginBottom: -1 }}
              >
                {tab === 'ALL' ? 'All' : STATUS_CONFIG[tab]?.label}
                {count > 0 && (
                  <span className={`
                    rounded-full text-[10px] font-bold px-1.5 py-0.5 min-w-[18px] text-center
                    ${isActive ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-500'}
                  `}>
                    {count}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* ── Body ── */}
      <div className="p-6">

        {/* Empty state */}
        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border-2 border-dashed border-slate-200">
            <span className="text-5xl mb-4">📭</span>
            <p className="font-bold text-slate-700 text-base mb-1">
              No {activeTab === 'ALL' ? '' : STATUS_CONFIG[activeTab]?.label} orders yet
            </p>
            <p className="text-slate-400 text-sm">Your orders will appear here once placed</p>
          </div>
        )}

        {/* Table */}
        {filtered.length > 0 && (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse" style={{ minWidth: 700 }}>

                {/* Head — no Action column */}
                <thead>
                  <tr className="bg-slate-900">
                    {['Order ID', 'Item', 'Qty (kg)', 'Dropoff Address', 'Seller', 'Driver', 'Plate No.', 'Amount', 'Status'].map(h => (
                      <th
                        key={h}
                        className="px-4 py-3 text-left text-[10px] font-bold text-slate-400 uppercase tracking-widest border-r border-slate-800 whitespace-nowrap last:border-r-0"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>

                {/* Body */}
                <tbody>
                  {filtered.map((order, i) => {
                    const emoji = CATEGORY_EMOJI[order.category] || '📦'
                    const isConnecting = connectingIds.has(order._id)

                    return (
                      <tr
                        key={order._id || i}
                        className="border-b border-slate-50 hover:bg-slate-50 transition-colors duration-150"
                      >
                        {/* Order ID */}
                        <td className="px-4 py-3 border-r border-slate-100">
                          <span className="font-bold text-xs text-slate-800 font-mono">
                            #{order.orderId}
                          </span>
                        </td>

                        {/* Item */}
                        <td className="px-4 py-3 border-r border-slate-100">
                          <div className="flex items-center gap-2">
                            <span className="text-base">{emoji}</span>
                            <span className="font-semibold text-sm text-slate-800">
                              {order.item || 'N/A'}
                            </span>
                          </div>
                        </td>

                        {/* Qty */}
                        <td className="px-4 py-3 border-r border-slate-100">
                          <span className="bg-blue-50 text-blue-600 font-bold text-xs px-2 py-1 rounded-md">
                            ×{order.weight || 'N/A'}
                          </span>
                        </td>

                        {/* Address */}
                        <td className="px-4 py-3 border-r border-slate-100 max-w-[180px]">
                          <p className="text-xs text-slate-500 truncate">
                            📍 {order.dropout?.address || 'N/A'}
                          </p>
                        </td>

                        {/* Seller */}
                        <td className="px-4 py-3 border-r border-slate-100">
                          <span className="text-sm text-slate-700 font-medium">
                            {order.sellerId?.name || 'N/A'}
                          </span>
                        </td>

                        {/* Driver */}
                        <td className="px-4 py-3 border-r border-slate-100">
                          <span className="text-xs text-slate-400 font-mono">
                            {order.driverId
                              ? `...${String(order.driverId).slice(-6)}`
                              : '—'}
                          </span>
                        </td>

                        {/* Plate */}
                        <td className="px-4 py-3 border-r border-slate-100">
                          <span className="bg-slate-100 text-slate-600 text-xs font-semibold px-2 py-1 rounded-md font-mono">
                            {order.numberplate || '—'}
                          </span>
                        </td>

                        {/* Amount */}
                        <td className="px-4 py-3 border-r border-slate-100">
                          <span className="font-bold text-sm text-emerald-600">
                            ₹{order.totalprice?.toLocaleString('en-IN') || 'N/A'}
                          </span>
                        </td>

                        {/* Status — all logic lives here now */}
                        <td className="px-4 py-3">
                          <StatusCell
                            order={order}
                            onConnect={handleConnectDriver}
                            isConnecting={isConnecting}
                          />
                        </td>

                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Seller_History