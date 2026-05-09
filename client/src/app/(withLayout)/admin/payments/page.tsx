'use client';

import Actionbar from "@/components/UI/ActionBar"
import FBreadCrumb from "@/components/UI/FBreadCrumb"
import FTable from "@/components/UI/FTable"
import { Button, Modal, Tag, message } from "antd"
import { useEffect, useState } from "react"
import { ReloadOutlined, EyeOutlined, CheckCircleOutlined } from "@ant-design/icons";
import axios from "axios";
import { getFromLocalStorage } from "@/utils/local-storage";
import { authKey } from "@/constants/storageKey";
import dayjs from "dayjs";

const PaymentsPage = () => {
    const [data, setData] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState<any>(null);

    const fetchOrders = async () => {
        setIsLoading(true);
        try {
            const token = getFromLocalStorage(authKey);
            const res = await axios.get(`${process.env.NEXT_PUBLIC_API_BASE_URL}/order`, {
                headers: { Authorization: token }
            });
            // Assuming the order endpoint supports list/get all
            setData(res.data.data || []);
        } catch (err) {
            message.error('Failed to load payments/orders');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const markAsPaid = async (id: string) => {
        try {
            const token = getFromLocalStorage(authKey);
            await axios.patch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/order/${id}`, { isPaid: true }, {
                headers: { Authorization: token }
            });
            message.success('Marked as paid');
            fetchOrders();
            setIsModalOpen(false);
        } catch (err) {
            message.error('Failed to update status');
        }
    };

    const showModal = (order: any) => {
        setSelectedOrder(order);
        setIsModalOpen(true);
    };

    const columns = [
        { title: 'Invoice #', dataIndex: 'invoiceNumber', key: 'invoice' },
        {
            title: 'Created At',
            dataIndex: 'createdAt',
            key: 'createdAt',
            render: (val: any) => dayjs(val).format('DD MMM YYYY')
        },
        {
            title: 'Amount (RM)',
            dataIndex: 'totalAmount',
            key: 'amount'
        },
        {
            title: 'Status',
            dataIndex: 'isPaid',
            key: 'status',
            render: (isPaid: boolean) => (
                <Tag color={isPaid ? 'green' : 'orange'}>
                    {isPaid ? 'PAID' : 'PENDING'}
                </Tag>
            )
        },
        {
            title: 'Action',
            key: 'action',
            render: (item: any) => (
                <Button type='primary' size="small" className="bg-primary" onClick={() => showModal(item)}>
                    <EyeOutlined /> Details
                </Button>
            )
        },
    ];

    return (
        <>
            <FBreadCrumb items={[{ label: "dashboard", link: `/admin/dashboard` }]} />
            <Actionbar title="Payments & Invoices">
                <Button type="primary" onClick={() => fetchOrders()}><ReloadOutlined /></Button>
            </Actionbar>

            <div style={{ marginTop: '10px' }}>
                <FTable
                    loading={isLoading}
                    columns={columns}
                    dataSource={data}
                    showPagination={true}
                />
            </div>

            <Modal
                title={`Invoice Details: ${selectedOrder?.invoiceNumber || ''}`}
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                footer={[
                    <Button key="close" onClick={() => setIsModalOpen(false)}>Close</Button>,
                    !selectedOrder?.isPaid && (
                        <Button key="pay" type="primary" className="bg-success" onClick={() => markAsPaid(selectedOrder.id)}>
                            <CheckCircleOutlined /> Mark as Paid
                        </Button>
                    )
                ]}
            >
                {selectedOrder && (
                    <div>
                        <div className="d-flex justify-content-between mb-3">
                            <strong>Status:</strong>
                            <Tag color={selectedOrder.isPaid ? 'green' : 'orange'}>
                                {selectedOrder.isPaid ? 'PAID' : 'PENDING'}
                            </Tag>
                        </div>
                        <table className="table table-bordered">
                            <tbody>
                                <tr>
                                    <td>Hardware Cost</td>
                                    <td className="text-end">RM {selectedOrder.hardware || 0}</td>
                                </tr>
                                <tr>
                                    <td>Software Cost</td>
                                    <td className="text-end">RM {selectedOrder.software || 0}</td>
                                </tr>
                                <tr>
                                    <td>Technician Fee</td>
                                    <td className="text-end">RM {selectedOrder.technician_bill || 0}</td>
                                </tr>
                                <tr>
                                    <td>Parts Used</td>
                                    <td className="text-end">{selectedOrder.parts || 'None'}</td>
                                </tr>
                                <tr>
                                    <td>Tax</td>
                                    <td className="text-end">RM {selectedOrder.tax || 0}</td>
                                </tr>
                                <tr>
                                    <th>Total Amount</th>
                                    <th className="text-end fs-5">RM {selectedOrder.totalAmount || 0}</th>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                )}
            </Modal>
        </>
    );
};

export default PaymentsPage;
