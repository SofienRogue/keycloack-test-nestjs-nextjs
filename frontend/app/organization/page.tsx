'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { organizationsApi } from '@/lib/organizations';
import { CreateOrganizationForm } from "@/components/form/create-organization-form";

interface Organization {
    id: string;
    name: string;
    description: string;
    role: string;
    memberCount: number;
    enabled: boolean;
    joinedAt?: string;
}

export default  function OrganizationManager() {
    const { data: session } = useSession();
    const [organizations, setOrganizations] = useState<Organization[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [error, setError] = useState<string>('');

    const loadOrganizations = async () => {
        try {
            setError('');
            const orgs = await organizationsApi.getMyOrganizations();
            setOrganizations(orgs);
        } catch (error) {
            setError('Failed to load organizations');
            console.error('Error loading organizations:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-white">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Organizations</h1>
                    <p className="mt-2 text-sm text-gray-600">
                        Manage your Keycloak organizations
                    </p>
                </div>
                <button
                    onClick={() => setShowCreateForm(true)}
                    className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
                >
                    Create Organization
                </button>
            </div>

            {error && (
                <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
                    <p className="text-red-800">{error}</p>
                </div>
            )}

            {showCreateForm && (
                <CreateOrganizationForm
                    onSuccess={() => {
                        setShowCreateForm(false);
                        loadOrganizations();
                    }}
                    onCancel={() => setShowCreateForm(false)}
                />
            )}
        </div>
    );
}