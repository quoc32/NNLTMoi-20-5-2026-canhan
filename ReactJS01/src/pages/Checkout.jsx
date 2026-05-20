import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { getCart, checkoutCart } from '../services/api';
import { CheckCircle2, CreditCard, ShieldCheck, ArrowRight } from 'lucide-react';

const Checkout = () => {
    const navigate = useNavigate();
    const [cart, setCart] = useState({ items: [], subtotal: 0, itemCount: 0 });
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState('');
    const [formData, setFormData] = useState({
        shippingName: '',
        shippingPhone: '',
        shippingAddress: '',
        note: ''
    });

    useEffect(() => {
        const fetchCart = async () => {
            try {
                const res = await getCart();
                const data = res.data.data || { items: [], subtotal: 0, itemCount: 0 };
                setCart(data);
            } catch (error) {
                setMessage(error.response?.data?.message || 'Không tải được giỏ hàng');
            } finally {
                setLoading(false);
            }
        };

        fetchCart();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setMessage('');

        try {
            const res = await checkoutCart({ ...formData, paymentMethod: 'COD' });
            navigate(`/orders?order=${res.data.data.id}`);
        } catch (error) {
            setMessage(error.response?.data?.message || 'Thanh toán thất bại');
        } finally {
            setSubmitting(false);
        }
    };

    const subtotal = Number(cart.subtotal || 0);

    return (
        <div className="min-h-screen bg-[#F7F8FC]">
            <Navbar />
            <main className="max-w-6xl mx-auto px-4 md:px-8 py-10">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <p className="text-sm font-bold text-indigo-600 uppercase tracking-[0.3em] mb-2">Thanh toán</p>
                        <h1 className="text-3xl md:text-4xl font-black text-gray-900">Xác nhận đơn hàng COD</h1>
                    </div>
                    <Link to="/cart" className="text-indigo-600 font-bold hover:underline">Quay lại giỏ hàng</Link>
                </div>

                {message && (
                    <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-red-700 font-medium">
                        {message}
                    </div>
                )}

                {loading ? (
                    <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-8">
                        <div className="bg-white rounded-[2rem] border border-gray-100 p-6 animate-pulse h-[36rem]" />
                        <div className="bg-white rounded-[2rem] border border-gray-100 p-6 animate-pulse h-[28rem]" />
                    </div>
                ) : cart.items.length === 0 ? (
                    <div className="bg-white rounded-[2rem] border border-gray-100 p-10 text-center">
                        <CheckCircle2 className="w-16 h-16 mx-auto mb-4 text-indigo-200" />
                        <h2 className="text-2xl font-black text-gray-900 mb-2">Giỏ hàng trống</h2>
                        <p className="text-gray-500 mb-8">Bạn cần thêm khóa học vào giỏ trước khi thanh toán.</p>
                        <Link to="/courses" className="inline-flex items-center gap-2 bg-indigo-600 text-white font-bold px-6 py-3 rounded-2xl">Mua ngay</Link>
                    </div>
                ) : (
                    <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-8 items-start">
                        <section className="bg-white rounded-[2rem] border border-gray-100 p-6 md:p-8 shadow-sm">
                            <h2 className="text-2xl font-black text-gray-900 mb-6">Thông tin nhận hàng</h2>
                            <form onSubmit={handleSubmit} className="space-y-5">
                                <div className="grid md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Họ tên người nhận</label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.shippingName}
                                            onChange={(e) => setFormData({ ...formData, shippingName: e.target.value })}
                                            placeholder="Nguyễn Văn A"
                                            className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-600"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Số điện thoại</label>
                                        <input
                                            type="text"
                                            value={formData.shippingPhone}
                                            onChange={(e) => setFormData({ ...formData, shippingPhone: e.target.value })}
                                            placeholder="09xxxxxxxx"
                                            className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-600"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Địa chỉ giao hàng</label>
                                    <textarea
                                        required
                                        rows="4"
                                        value={formData.shippingAddress}
                                        onChange={(e) => setFormData({ ...formData, shippingAddress: e.target.value })}
                                        placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố"
                                        className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-600 resize-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Ghi chú</label>
                                    <textarea
                                        rows="3"
                                        value={formData.note}
                                        onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                                        placeholder="Yêu cầu giao hàng, thời gian nhận hàng..."
                                        className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-600 resize-none"
                                    />
                                </div>

                                <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4 flex gap-3">
                                    <ShieldCheck className="w-5 h-5 text-emerald-600 mt-0.5" />
                                    <p className="text-sm text-emerald-900 leading-relaxed">Phương thức thanh toán bắt buộc là COD. Ví điện tử có thể bổ sung về sau nhưng luồng này vẫn mặc định COD để đúng yêu cầu.</p>
                                </div>

                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="w-full inline-flex items-center justify-center gap-2 bg-indigo-600 text-white font-bold py-4 rounded-2xl shadow-lg shadow-indigo-600/20 hover:bg-indigo-700 transition-all disabled:opacity-60"
                                >
                                    {submitting ? 'Đang tạo đơn...' : 'Đặt hàng COD'}
                                    <ArrowRight className="w-5 h-5" />
                                </button>
                            </form>
                        </section>

                        <aside className="bg-white rounded-[2rem] border border-gray-100 p-6 shadow-xl shadow-indigo-500/5 space-y-6 sticky top-28">
                            <div>
                                <p className="text-xs font-black uppercase tracking-[0.3em] text-gray-400 mb-2">Đơn hàng</p>
                                <h3 className="text-2xl font-black text-gray-900">Thanh toán bằng COD</h3>
                            </div>

                            <div className="space-y-4">
                                {cart.items.map((item) => (
                                    <div key={item.id} className="flex items-start gap-4">
                                        <img src={item.courseThumbnail || 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800'} alt={item.courseTitle} className="w-16 h-16 rounded-2xl object-cover" />
                                        <div className="flex-1">
                                            <h4 className="font-bold text-gray-900 line-clamp-2">{item.courseTitle}</h4>
                                            <p className="text-sm text-gray-500">x{item.quantity}</p>
                                        </div>
                                        <div className="font-black text-indigo-600">{Number(item.lineTotal).toLocaleString('vi-VN')}đ</div>
                                    </div>
                                ))}
                            </div>

                            <div className="border-t border-gray-100 pt-4 space-y-3 text-sm">
                                <div className="flex items-center justify-between text-gray-600">
                                    <span>Tạm tính</span>
                                    <strong className="text-gray-900">{subtotal.toLocaleString('vi-VN')}đ</strong>
                                </div>
                                <div className="flex items-center justify-between text-lg">
                                    <span className="font-bold text-gray-900">Thanh toán COD</span>
                                    <strong className="text-indigo-600">{subtotal.toLocaleString('vi-VN')}đ</strong>
                                </div>
                            </div>

                            <div className="rounded-2xl bg-indigo-50 border border-indigo-100 p-4 flex items-center gap-3">
                                <CreditCard className="w-5 h-5 text-indigo-600" />
                                <p className="text-sm text-indigo-900">Hệ thống chỉ cho phép COD tại thời điểm này.</p>
                            </div>
                        </aside>
                    </div>
                )}
            </main>
        </div>
    );
};

export default Checkout;
