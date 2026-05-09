'use client';

import Actionbar from "@/components/UI/ActionBar"
import FBreadCrumb from "@/components/UI/FBreadCrumb"
import FTable from "@/components/UI/FTable"
import { useDebounced } from "@/redux/hooks"
import { Button, Input, Modal } from "antd"
import { useEffect, useState } from "react"
import { EyeOutlined, ReloadOutlined } from "@ant-design/icons";
import axios from "axios";
import { getFromLocalStorage } from "@/utils/local-storage";
import { authKey } from "@/constants/storageKey";

const TechniciansPage = () => {
    const [page, setPage] = useState<number>(1);
    const [size, setSize] = useState<number>(10);
    const [searchTerm, setSearchTerm] = useState<string>("");
    const [data, setData] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedTech, setSelectedTech] = useState<any>(null);
    const [workload, setWorkload] = useState<any>(null);

    const debouncedTerm = useDebounced({ searchQuery: searchTerm, delay: 600 });

    const fetchTechnicians = async () => {
        setIsLoading(true);
        try {
            const token = getFromLocalStorage(authKey);
            const res = await axios.get(`${process.env.NEXT_PUBLIC_API_BASE_URL}/technicians`, {
                headers: { Authorization: token }
            });
            setData(res.data.data);
        } catch (err) {
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchWorkload = async (id: string) => {
        try {
            const token = getFromLocalStorage(authKey);
            const res = await axios.get(`${process.env.NEXT_PUBLIC_API_BASE_URL}/technicians/${id}/workload`, {
                headers: { Authorization: token }
            });
            setWorkload(res.data.data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchTechnicians();
    }, [debouncedTerm]);

    const showModal = async (tech: any) => {
        setSelectedTech(tech);
        await fetchWorkload(tech.id);
        setIsModalOpen(true);
    };

    const columns = [
        { title: 'Name', dataIndex: 'name', key: 'name' },
        { title: 'Email', dataIndex: 'email', key: 'email' },
        { title: 'Phone', dataIndex: 'phone', key: 'phone', render: (data: any) => data || 'N/A' },
        {
            title: 'Action',
            key: 'action',
            render: (data: any) => (
                <Button type='primary' className="bg-primary" onClick={() => showModal(data)}>
                    <EyeOutlined /> View Workload
                </Button>
            )
        },
    ];

    return (
        <>
            <FBreadCrumb items={[{ label: "dashboard", link: `/admin/dashboard` }]} />
            <Actionbar title="Technician Management">
                <Input
                    placeholder='Search technicians...'
                    style={{ width: "35%" }}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
                <Button type="primary" onClick={() => fetchTechnicians()}><ReloadOutlined /></Button>
            </Actionbar>

            <div style={{ marginTop: '10px' }}>
                <FTable
                    loading={isLoading}
                    columns={columns}
                    dataSource={data}
                    pageSize={size}
                    showPagination={false}
                />
            </div>

            <Modal
                title="Technician Workload"
                open={isModalOpen}
                onOk={() => setIsModalOpen(false)}
                onCancel={() => setIsModalOpen(false)}
                footer={[<Button key="close" onClick={() => setIsModalOpen(false)}>Close</Button>]}
            >
                {selectedTech && workload && (
                    <div>
                        <p><strong>Technician:</strong> {selectedTech.name}</p>
                        <hr />
                        <div className="row text-center mb-3">
                            <div className="col-6">
                                <div className="card bg-light p-2">
                                    <h3>{workload.activeJobs}</h3>
                                    <small>Active Jobs</small>
                                </div>
                            </div>
                            <div className="col-6">
                                <div className="card bg-light p-2">
                                    <h3>{workload.completedJobs}</h3>
                                    <small>Completed</small>
                                </div>
                            </div>
                        </div>
                        <h6>Recent Jobs:</h6>
                        <ul className="list-group list-group-flush">
                            {workload.recentJobs.map((job: any) => (
                                <li key={job.id} className="list-group-item d-flex justify-content-between align-items-center">
                                    <div>
                                        <small className="d-block fw-bold">{job.brand} {job.model}</small>
                                        <small className="text-muted">{job.issue}</small>
                                    </div>
                                    <span className={`badge ${job.status === 'COMPLETED' ? 'bg-success' : 'bg-info'}`}>{job.status}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </Modal>
        </>
    );
};

export default TechniciansPage;
