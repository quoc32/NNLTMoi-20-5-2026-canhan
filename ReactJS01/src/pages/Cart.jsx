import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { getCart, updateCartItem, removeCartItem } from '../services/api';
import { ShoppingCart, Minus, Plus, Trash2, ArrowRight, BadgeInfo } from 'lucide-react';

const Cart = () => {
    const navigate = useNavigate();
    const [cart, setCart] = useState({ items: [], subtotal: 0, itemCount: 0 });
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');

    const fetchCart = async () => {
        setLoading(true);
        try {
            const res = await getCart();
            setCart(res.data.data || { items: [], subtotal: 0, itemCount: 0 });
        } catch (error) {
            setMessage(error.response?.data?.message || 'Không tải được giỏ hàng');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCart();
    }, []);

    const items = cart.items || [];

    const total = useMemo(() => {
        return items.reduce((sum, item) => sum + Number(item.lineTotal || 0), 0);
    }, [items]);

    const changeQuantity = async (itemId, quantity) => {
        try {
            const res = await updateCartItem(itemId, { quantity });
            setCart(res.data.data);
        } catch (error) {
            setMessage(error.response?.data?.message || 'Cập nhật giỏ hàng thất bại');
        }
    };

    const handleRemove = async (itemId) => {
        try {
            const res = await removeCartItem(itemId);
            setCart(res.data.data);
        } catch (error) {
            setMessage(error.response?.data?.message || 'Xóa sản phẩm thất bại');
        }
    };

    return (
        <div className="min-h-screen bg-[#F7F8FC]">
            <Navbar />
            <main className="max-w-7xl mx-auto px-4 md:px-8 py-10">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <p className="text-sm font-bold text-indigo-600 uppercase tracking-[0.3em] mb-2">Giỏ hàng</p>
                        <h1 className="text-3xl md:text-4xl font-black text-gray-900">Sản phẩm bạn đã chọn</h1>
                    </div>
                    <Link to="/courses" className="hidden md:inline-flex text-indigo-600 font-bold hover:underline">
                        Tiếp tục mua sắm
                    </Link>
                </div>

                {message && (
                    <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-800 font-medium">
                        {message}
                    </div>
                )}

                {loading ? (
                    <div className="grid lg:grid-cols-[1.6fr_0.9fr] gap-8">
                        <div className="space-y-4">
                            {[1, 2].map((item) => (
                                <div key={item} className="bg-white rounded-3xl border border-gray-100 p-5 animate-pulse h-36" />
                            ))}
                        </div>
                        <div className="bg-white rounded-3xl border border-gray-100 p-6 animate-pulse h-72" />
                    </div>
                ) : items.length === 0 ? (
                    <div className="bg-white rounded-[2rem] border border-gray-100 p-10 text-center">
                        <ShoppingCart className="w-16 h-16 text-indigo-200 mx-auto mb-4" />
                        <h2 className="text-2xl font-black text-gray-900 mb-2">Giỏ hàng đang trống</h2>
                        <p className="text-gray-500 mb-8">Hãy thêm một khóa học vào giỏ để bắt đầu thanh toán COD.</p>
                        <Link to="/courses" className="inline-flex items-center gap-2 bg-indigo-600 text-white font-bold px-6 py-3 rounded-2xl shadow-lg shadow-indigo-600/20">
                            Khám phá khóa học
                        </Link>
                    </div>
                ) : (
                    <div className="grid lg:grid-cols-[1.6fr_0.9fr] gap-8 items-start">
                        <section className="space-y-4">
                            {items.map((item) => {
                                const course = item.Course || {};
                                const image = item.courseThumbnail || course.thumbnail || 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800';

                                return (
                                    <article key={item.id} className="bg-white rounded-[2rem] border border-gray-100 p-5 md:p-6 shadow-sm">
                                        <div className="flex flex-col md:flex-row gap-5">
                                            <img src={image} alt={item.courseTitle} className="w-full md:w-44 h-44 object-cover rounded-2xl" />
                                            <div className="flex-1">
                                                <div className="flex items-start justify-between gap-4">
                                                    <div>
                                                        <p className="text-xs font-bold uppercase tracking-widest text-indigo-600 mb-2">{item.instructor}</p>
                                                        <h2 className="text-xl font-black text-gray-900 mb-2">{item.courseTitle}</h2>
                                                        <p className="text-sm text-gray-500 line-clamp-2">Thanh toán một lần qua COD, nhận quyền truy cập khóa học ngay sau khi đơn được xác nhận.</p>
                                                    </div>
                                                    <button onClick={() => handleRemove(item.id)} className="text-gray-400 hover:text-red-500 transition-colors">
                                                        <Trash2 className="w-5 h-5" />
                                                    </button>
                                                </div>

                                                <div className="flex flex-wrap items-center justify-between gap-4 mt-6">
                                                    <div className="flex items-center gap-3 rounded-2xl bg-gray-50 p-2">
                                                        <button
                                                            onClick={() => changeQuantity(item.id, Number(item.quantity) - 1)}
                                                            className="w-10 h-10 rounded-xl bg-white border border-gray-200 flex items-center justify-center hover:border-indigo-300"
                                                        >
                                                            <Minus className="w-4 h-4" />
                                                        </button>
                                                        <span className="w-10 text-center font-bold text-gray-900">{item.quantity}</span>
                                                        <button
                                                            onClick={() => changeQuantity(item.id, Number(item.quantity) + 1)}
                                                            className="w-10 h-10 rounded-xl bg-white border border-gray-200 flex items-center justify-center hover:border-indigo-300"
                                                        >
                                                            <Plus className="w-4 h-4" />
                                                        </button>
                                                    </div>

                                                    <div className="text-right">
                                                        <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-1">Thành tiền</p>
                                                        <p className="text-2xl font-black text-indigo-600">{Number(item.lineTotal).toLocaleString('vi-VN')}đ</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </article>
                                );
                            })}
                        </section>

                        <aside className="sticky top-28 bg-white rounded-[2rem] border border-gray-100 p-6 shadow-xl shadow-indigo-500/5 space-y-6">
                            <div>
                                <p className="text-xs font-black uppercase tracking-[0.3em] text-gray-400 mb-2">Tóm tắt đơn</p>
                                <h3 className="text-2xl font-black text-gray-900">Thanh toán COD</h3>
                            </div>

                            <div className="space-y-3 text-sm text-gray-600">
                                <div className="flex items-center justify-between">
                                    <span>Số khóa học</span>
                                    <strong className="text-gray-900">{cart.itemCount || items.length}</strong>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span>Tạm tính</span>
                                    <strong className="text-gray-900">{total.toLocaleString('vi-VN')}đ</strong>
                                </div>
                                <div className="flex items-center justify-between text-lg">
                                    <span className="font-bold text-gray-900">Tổng cộng</span>
                                    <strong className="text-indigo-600">{total.toLocaleString('vi-VN')}đ</strong>
                                </div>
                            </div>

                            <div className="rounded-2xl bg-indigo-50 border border-indigo-100 p-4 flex gap-3">
                                <BadgeInfo className="w-5 h-5 text-indigo-600 mt-0.5" />
                                <p className="text-sm text-indigo-900 leading-relaxed">Giỏ hàng này chỉ hỗ trợ thanh toán COD ở bước tiếp theo để đúng yêu cầu của bài toán.</p>
                            </div>

                            <button
                                onClick={() => navigate('/checkout')}
                                className="w-full inline-flex items-center justify-center gap-2 bg-indigo-600 text-white font-bold py-4 rounded-2xl shadow-lg shadow-indigo-600/20 hover:bg-indigo-700 transition-all"
                            >
                                Đi đến thanh toán
                                <ArrowRight className="w-5 h-5" />
                            </button>
                        </aside>
                    </div>
                )}
            </main>
        </div>
    );
};

export default Cart;
