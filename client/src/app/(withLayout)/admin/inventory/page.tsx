'use client';

import Actionbar from "@/components/UI/ActionBar"
import FBreadCrumb from "@/components/UI/FBreadCrumb"
import FTable from "@/components/UI/FTable"
import { Button, Input, Modal, Form, InputNumber, message } from "antd"
import { useEffect, useState } from "react"
import { PlusOutlined, EditOutlined, DeleteOutlined, ReloadOutlined } from "@ant-design/icons";
import axios from "axios";
import { getFromLocalStorage } from "@/utils/local-storage";
import { authKey } from "@/constants/storageKey";

const InventoryPage = () => {
    const [data, setData] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<any>(null);
    const [form] = Form.useForm();

    const fetchInventory = async () => {
        setIsLoading(true);
        try {
            const token = getFromLocalStorage(authKey);
            const res = await axios.get(`${process.env.NEXT_PUBLIC_API_BASE_URL}/inventory`, {
                headers: { Authorization: token }
            });
            setData(res.data.data);
        } catch (err) {
            message.error('Failed to load inventory');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchInventory();
    }, []);

    const handleDelete = async (id: string) => {
        try {
            const token = getFromLocalStorage(authKey);
            await axios.delete(`${process.env.NEXT_PUBLIC_API_BASE_URL}/inventory/${id}`, {
                headers: { Authorization: token }
            });
            message.success('Item deleted');
            fetchInventory();
        } catch (err) {
            message.error('Delete failed');
        }
    };

    const showModal = (item?: any) => {
        setEditingItem(item || null);
        if (item) {
            form.setFieldsValue(item);
        } else {
            form.resetFields();
        }
        setIsModalOpen(true);
    };

    const handleSubmit = async (values: any) => {
        try {
            const token = getFromLocalStorage(authKey);
            if (editingItem) {
                await axios.patch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/inventory/${editingItem.id}`, values, {
                    headers: { Authorization: token }
                });
                message.success('Item updated');
            } else {
                await axios.post(`${process.env.NEXT_PUBLIC_API_BASE_URL}/inventory`, values, {
                    headers: { Authorization: token }
                });
                message.success('Item created');
            }
            setIsModalOpen(false);
            fetchInventory();
        } catch (err) {
            message.error('Save failed');
        }
    };

    const columns = [
        { title: 'Name', dataIndex: 'name', key: 'name' },
        { title: 'SKU', dataIndex: 'sku', key: 'sku' },
        { title: 'Quantity', dataIndex: 'quantity', key: 'quantity' },
        { title: 'Min Level', dataIndex: 'minLevel', key: 'minLevel' },
        { title: 'Price (RM)', dataIndex: 'price', key: 'price', render: (val: any) => val ? `RM ${val}` : 'N/A' },
        {
            title: 'Action',
            key: 'action',
            render: (item: any) => (
                <div className="d-flex gap-1">
                    <Button type='primary' size="small" className="bg-primary" onClick={() => showModal(item)}>
                        <EditOutlined />
                    </Button>
                    <Button danger size="small" onClick={() => handleDelete(item.id)}>
                        <DeleteOutlined />
                    </Button>
                </div>
            )
        },
    ];

    return (
        <>
            <FBreadCrumb items={[{ label: "dashboard", link: `/admin/dashboard` }]} />
            <Actionbar title="Inventory Management">
                <div className="d-flex gap-2">
                    <Button type="primary" onClick={() => fetchInventory()}><ReloadOutlined /></Button>
                    <Button type='primary' className="bg-success" onClick={() => showModal()}>
                        <PlusOutlined /> Add Item
                    </Button>
                </div>
            </Actionbar>

            <div style={{ marginTop: '10px' }}>
                <FTable
                    loading={isLoading}
                    columns={columns}
                    dataSource={data}
                    showPagination={false}
                />
            </div>

            <Modal
                title={editingItem ? "Edit Inventory Item" : "Add Inventory Item"}
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                footer={null}
            >
                <Form form={form} layout="vertical" onFinish={handleSubmit}>
                    <Form.Item label="Name" name="name" rules={[{ required: true, message: 'Required' }]}>
                        <Input />
                    </Form.Item>
                    <Form.Item label="SKU" name="sku" rules={[{ required: true, message: 'Required' }]}>
                        <Input />
                    </Form.Item>
                    <Form.Item label="Quantity" name="quantity" rules={[{ required: true, message: 'Required' }]}>
                        <InputNumber min={0} style={{ width: '100%' }} />
                    </Form.Item>
                    <Form.Item label="Min Level" name="minLevel" initialValue={5}>
                        <InputNumber min={0} style={{ width: '100%' }} />
                    </Form.Item>
                    <Form.Item label="Price (RM)" name="price">
                        <InputNumber min={0} style={{ width: '100%' }} />
                    </Form.Item>
                    <Form.Item>
                        <Button type="primary" htmlType="submit" block>
                            {editingItem ? 'Update' : 'Create'}
                        </Button>
                    </Form.Item>
                </Form>
            </Modal>
        </>
    );
};

export default InventoryPage;
