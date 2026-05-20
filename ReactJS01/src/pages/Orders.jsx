import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { getOrders, cancelOrder } from '../services/api';
import { Package, Clock3, Truck, CheckCircle2, XCircle, RotateCcw, ArrowRight, BadgeAlert } from 'lucide-react';

const STATUS_META = {
    NEW: { label: 'Đơn hàng mới', color: 'bg-slate-100 text-slate-700', icon: Clock3 },
    CONFIRMED: { label: 'Đã xác nhận', color: 'bg-blue-100 text-blue-700', icon: CheckCircle2 },
    PREPARING: { label: 'Shop đang chuẩn bị hàng', color: 'bg-amber-100 text-amber-700', icon: Package },
    SHIPPING: { label: 'Đang giao hàng', color: 'bg-violet-100 text-violet-700', icon: Truck },
    DELIVERED: { label: 'Đã giao thành công', color: 'bg-emerald-100 text-emerald-700', icon: CheckCircle2 },
    CANCELED: { label: 'Đã hủy đơn hàng', color: 'bg-rose-100 text-rose-700', icon: XCircle },
};

const STEP_ORDER = ['NEW', 'CONFIRMED', 'PREPARING', 'SHIPPING', 'DELIVERED', 'CANCELED'];

const Orders = () => {
    const [searchParams] = useSearchParams();
    const [orders, setOrders] = useState([]);
    const [selectedOrderId, setSelectedOrderId] = useState(searchParams.get('order') || '');
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const res = await getOrders();
            const list = res.data.data || [];
            setOrders(list);
            if (!selectedOrderId && list[0]) {
                setSelectedOrderId(list[0].id);
            }
        } catch (error) {
            setMessage(error.response?.data?.message || 'Không tải được đơn hàng');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const selectedOrder = useMemo(
        () => orders.find((order) => order.id === selectedOrderId) || orders[0],
        [orders, selectedOrderId]
    );

    const canCancel = (order) => {
        if (!order) return false;
        if (order.status === 'DELIVERED' || order.status === 'CANCELED') return false;
        const ageInMinutes = (Date.now() - new Date(order.createdAt).getTime()) / 60000;
        return ageInMinutes <= 30;
    };

    const handleCancel = async (order) => {
        const reason = window.prompt('Nhập lý do hủy đơn (không bắt buộc):') || '';
        try {
            const res = await cancelOrder(order.id, { reason });
            setOrders((prev) => prev.map((item) => (item.id === order.id ? res.data.data : item)));
            setSelectedOrderId(order.id);
        } catch (error) {
            setMessage(error.response?.data?.message || 'Hủy đơn thất bại');
        }
    };

    const renderTimeline = (order) => {
        const currentIndex = STEP_ORDER.indexOf(order.status);
        const timeline = ['NEW', 'CONFIRMED', 'PREPARING', 'SHIPPING', 'DELIVERED'];

        return (
            <div className="space-y-4">
                {timeline.map((status, index) => {
                    const meta = STATUS_META[status];
                    const Icon = meta.icon;
                    const completed = currentIndex >= index && order.status !== 'CANCELED';
                    const active = order.status === status;

                    return (
                        <div key={status} className="flex items-start gap-3">
                            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${completed ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-400'}`}>
                                <Icon className="w-5 h-5" />
                            </div>
                            <div className="flex-1 pb-4 border-b border-gray-100">
                                <div className="flex items-center justify-between gap-3">
                                    <div>
                                        <p className={`font-bold ${active ? 'text-indigo-600' : 'text-gray-900'}`}>{meta.label}</p>
                                        <p className="text-sm text-gray-500">
                                            {status === 'NEW' && 'Đơn mới vừa được tạo'}
                                            {status === 'CONFIRMED' && 'Đơn đã được hệ thống hoặc shop xác nhận'}
                                            {status === 'PREPARING' && 'Shop bắt đầu đóng gói và chuẩn bị'}
                                            {status === 'SHIPPING' && 'Đơn đang được bàn giao cho đơn vị vận chuyển'}
                                            {status === 'DELIVERED' && 'Đơn đã hoàn tất'}
                                        </p>
                                    </div>
                                    {active && <span className={`px-3 py-1 rounded-full text-xs font-bold ${meta.color}`}>Đang xử lý</span>}
                                </div>
                                {status === 'CONFIRMED' && order.confirmedAt && <p className="text-xs text-gray-400 mt-1">{new Date(order.confirmedAt).toLocaleString('vi-VN')}</p>}
                                {status === 'PREPARING' && order.preparingAt && <p className="text-xs text-gray-400 mt-1">{new Date(order.preparingAt).toLocaleString('vi-VN')}</p>}
                                {status === 'SHIPPING' && order.shippingAt && <p className="text-xs text-gray-400 mt-1">{new Date(order.shippingAt).toLocaleString('vi-VN')}</p>}
                                {status === 'DELIVERED' && order.deliveredAt && <p className="text-xs text-gray-400 mt-1">{new Date(order.deliveredAt).toLocaleString('vi-VN')}</p>}
                            </div>
                        </div>
                    );
                })}

                {order.status === 'CANCELED' && (
                    <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 bg-rose-100 text-rose-600">
                            <XCircle className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                            <p className="font-bold text-rose-700">Đơn đã hủy</p>
                            <p className="text-sm text-gray-500">{order.cancelReason || 'Không có lý do bổ sung'}</p>
                        </div>
                    </div>
                )}

                {order.cancelRequestStatus === 'REQUESTED' && (
                    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 flex gap-3">
                        <BadgeAlert className="w-5 h-5 text-amber-600 mt-0.5" />
                        <div>
                            <p className="font-bold text-amber-900">Đã gửi yêu cầu hủy đơn cho shop</p>
                            <p className="text-sm text-amber-800">Shop sẽ kiểm tra và phản hồi lại yêu cầu này.</p>
                        </div>
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-[#F7F8FC]">
            <Navbar />
            <main className="max-w-7xl mx-auto px-4 md:px-8 py-10">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <p className="text-sm font-bold text-indigo-600 uppercase tracking-[0.3em] mb-2">Đơn hàng</p>
                        <h1 className="text-3xl md:text-4xl font-black text-gray-900">Theo dõi lịch sử mua hàng</h1>
                    </div>
                    <Link to="/courses" className="text-indigo-600 font-bold hover:underline inline-flex items-center gap-2">
                        Mua thêm khóa học <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>

                {message && (
                    <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-red-700 font-medium">
                        {message}
                    </div>
                )}

                {loading ? (
                    <div className="grid lg:grid-cols-[0.9fr_1.1fr] gap-8">
                        <div className="bg-white rounded-[2rem] border border-gray-100 p-6 animate-pulse h-[40rem]" />
                        <div className="bg-white rounded-[2rem] border border-gray-100 p-6 animate-pulse h-[40rem]" />
                    </div>
                ) : orders.length === 0 ? (
                    <div className="bg-white rounded-[2rem] border border-gray-100 p-10 text-center">
                        <Package className="w-16 h-16 mx-auto mb-4 text-indigo-200" />
                        <h2 className="text-2xl font-black text-gray-900 mb-2">Chưa có đơn hàng nào</h2>
                        <p className="text-gray-500 mb-8">Lịch sử mua hàng và trạng thái đơn sẽ hiển thị tại đây.</p>
                        <Link to="/courses" className="inline-flex items-center gap-2 bg-indigo-600 text-white font-bold px-6 py-3 rounded-2xl">Bắt đầu mua sắm</Link>
                    </div>
                ) : (
                    <div className="grid lg:grid-cols-[0.9fr_1.1fr] gap-8 items-start">
                        <section className="bg-white rounded-[2rem] border border-gray-100 p-4 md:p-6 shadow-sm space-y-3">
                            {orders.map((order) => {
                                const meta = STATUS_META[order.status] || STATUS_META.NEW;
                                const Icon = meta.icon;
                                const selected = selectedOrder?.id === order.id;

                                return (
                                    <button
                                        key={order.id}
                                        onClick={() => setSelectedOrderId(order.id)}
                                        className={`w-full text-left rounded-2xl border p-4 transition-all ${selected ? 'border-indigo-200 bg-indigo-50 shadow-md' : 'border-gray-100 bg-white hover:border-gray-200'}`}
                                    >
                                        <div className="flex items-center justify-between gap-4">
                                            <div>
                                                <p className="text-xs font-black uppercase tracking-widest text-gray-400">{order.orderNumber}</p>
                                                <h2 className="font-bold text-gray-900 mt-1">{order.shippingName}</h2>
                                                <p className="text-sm text-gray-500">{new Date(order.createdAt).toLocaleString('vi-VN')}</p>
                                            </div>
                                            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${meta.color}`}>
                                                <Icon className="w-5 h-5" />
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-between mt-4">
                                            <span className={`text-xs font-bold px-3 py-1 rounded-full ${meta.color}`}>{meta.label}</span>
                                            <strong className="text-indigo-600">{Number(order.totalAmount).toLocaleString('vi-VN')}đ</strong>
                                        </div>
                                    </button>
                                );
                            })}
                        </section>

                        <section className="bg-white rounded-[2rem] border border-gray-100 p-6 md:p-8 shadow-xl shadow-indigo-500/5">
                            {selectedOrder ? (
                                <div className="space-y-8">
                                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                                        <div>
                                            <p className="text-xs font-black uppercase tracking-[0.3em] text-gray-400 mb-2">Chi tiết đơn hàng</p>
                                            <h2 className="text-2xl font-black text-gray-900">{selectedOrder.orderNumber}</h2>
                                            <p className="text-gray-500 mt-1">{selectedOrder.shippingName} - {selectedOrder.shippingPhone || 'Chưa có SĐT'}</p>
                                        </div>
                                        <div className={`px-4 py-2 rounded-2xl font-bold ${STATUS_META[selectedOrder.status]?.color || STATUS_META.NEW.color}`}>
                                            {STATUS_META[selectedOrder.status]?.label || selectedOrder.status}
                                        </div>
                                    </div>

                                    <div className="grid md:grid-cols-2 gap-4 text-sm">
                                        <div className="rounded-2xl bg-gray-50 p-4">
                                            <p className="text-gray-500 mb-1">Địa chỉ nhận hàng</p>
                                            <p className="font-semibold text-gray-900 leading-relaxed">{selectedOrder.shippingAddress}</p>
                                        </div>
                                        <div className="rounded-2xl bg-gray-50 p-4">
                                            <p className="text-gray-500 mb-1">Thanh toán</p>
                                            <p className="font-semibold text-gray-900">COD - {selectedOrder.paymentStatus}</p>
                                            <p className="text-gray-500 mt-1">Tổng tiền: {Number(selectedOrder.totalAmount).toLocaleString('vi-VN')}đ</p>
                                        </div>
                                    </div>

                                    <div>
                                        <h3 className="text-xl font-black text-gray-900 mb-4">Theo dõi trạng thái</h3>
                                        {renderTimeline(selectedOrder)}
                                    </div>

                                    <div>
                                        <h3 className="text-xl font-black text-gray-900 mb-4">Sản phẩm đã mua</h3>
                                        <div className="space-y-4">
                                            {selectedOrder.items.map((item) => (
                                                <div key={item.id} className="flex items-center gap-4 rounded-2xl border border-gray-100 p-4">
                                                    <img src={item.courseThumbnail || 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800'} alt={item.courseTitle} className="w-16 h-16 object-cover rounded-2xl" />
                                                    <div className="flex-1">
                                                        <p className="font-bold text-gray-900">{item.courseTitle}</p>
                                                        <p className="text-sm text-gray-500">{item.instructor} • x{item.quantity}</p>
                                                    </div>
                                                    <p className="font-black text-indigo-600">{Number(item.lineTotal).toLocaleString('vi-VN')}đ</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {canCancel(selectedOrder) && selectedOrder.status !== 'CANCELED' && (
                                        <button
                                            onClick={() => handleCancel(selectedOrder)}
                                            className="w-full inline-flex items-center justify-center gap-2 bg-rose-600 text-white font-bold py-4 rounded-2xl shadow-lg shadow-rose-600/20 hover:bg-rose-700 transition-all"
                                        >
                                            <RotateCcw className="w-5 h-5" />
                                            {selectedOrder.status === 'PREPARING' ? 'Gửi yêu cầu hủy đơn' : 'Hủy đơn hàng'}
                                        </button>
                                    )}
                                </div>
                            ) : (
                                <div className="h-full flex items-center justify-center text-gray-400 py-24">
                                    Chọn một đơn hàng để xem chi tiết
                                </div>
                            )}
                        </section>
                    </div>
                )}
            </main>
        </div>
    );
};

export default Orders;
