import React from 'react';

const HealthReports = ({ patient, showNotification }) => {
    if (!patient || !patient.reports) return null;

    const getStatusColor = (status) => {
        switch (status.toLowerCase()) {
            case 'normal':
                return 'bg-green-100 text-green-800';
            case 'abnormal':
                return 'bg-red-100 text-red-800';
            case 'pending':
                return 'bg-yellow-100 text-yellow-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    const getReportIcon = (type) => {
        switch (type.toLowerCase()) {
            case 'blood test':
                return (
                    <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                );
            case 'ecg':
                return (
                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                );
            case 'x-ray':
                return (
                    <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                );
            case 'hba1c test':
                return (
                    <svg className="w-5 h-5 text-pink-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                );
            case 'lung function':
                return (
                    <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                );
            default:
                return (
                    <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                );
        }
    };

    return (
        <div className="space-y-6">
            <div className="bg-white/90 glass-effect p-6 rounded-2xl shadow-sm border border-gray-100 card-hover">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-semibold text-gray-800">Health Reports</h2>
                    <div className="text-sm text-gray-500">
                        {patient.reports.length} report(s) available
                    </div>
                </div>

                {patient.reports.length === 0 ? (
                    <div className="text-center py-8">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                        </div>
                        <h3 className="text-lg font-medium text-gray-800 mb-2">No Reports Available</h3>
                        <p className="text-gray-600">No health reports have been uploaded for this patient yet.</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {patient.reports.map((report) => (
                            <div key={report.id} className="bg-gray-50 rounded-xl p-4 border border-gray-200 hover:bg-gray-100 transition-colors">
                                <div className="flex items-center justify-between mb-3">
                                    <div className="flex items-center space-x-4">
                                        <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center border border-gray-200">
                                            {getReportIcon(report.type)}
                                        </div>
                                        <div>
                                            <div className="flex items-center space-x-2">
                                                <span className="font-medium text-gray-800">{report.type}</span>
                                                <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(report.status)}`}>
                                                    {report.status}
                                                </span>
                                            </div>
                                            <div className="text-sm text-gray-600">ID: {report.id} • {report.date}</div>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <button
                                            onClick={() => showNotification(`Opening ${report.type} report...`, 'info')}
                                            className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                                        >
                                            View Details
                                        </button>
                                        <button
                                            onClick={() => showNotification(`Downloading ${report.type} report...`, 'info')}
                                            className="text-green-600 hover:text-green-700 text-sm font-medium"
                                        >
                                            Download
                                        </button>
                                    </div>
                                </div>
                                
                                <div className="bg-white rounded-lg p-4 border border-gray-200">
                                    <div className="flex items-center space-x-2 mb-2">
                                        <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                                        </svg>
                                        <span className="text-sm font-medium text-gray-700">AI Analysis</span>
                                    </div>
                                    <p className="text-sm text-gray-700">{report.aiAnalysis}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Report Summary */}
            {patient.reports.length > 0 && (
                <div className="bg-white/90 glass-effect p-6 rounded-2xl shadow-sm border border-gray-100 card-hover">
                    <h3 className="text-xl font-semibold text-gray-800 mb-4">Report Summary</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                            <div className="text-sm text-blue-600 font-medium">Total Reports</div>
                            <div className="text-2xl font-semibold text-gray-800">{patient.reports.length}</div>
                        </div>
                        <div className="bg-green-50 rounded-xl p-4 border border-green-100">
                            <div className="text-sm text-green-600 font-medium">Normal Results</div>
                            <div className="text-2xl font-semibold text-gray-800">
                                {patient.reports.filter(r => r.status.toLowerCase() === 'normal').length}
                            </div>
                        </div>
                        <div className="bg-red-50 rounded-xl p-4 border border-red-100">
                            <div className="text-sm text-red-600 font-medium">Abnormal Results</div>
                            <div className="text-2xl font-semibold text-gray-800">
                                {patient.reports.filter(r => r.status.toLowerCase() === 'abnormal').length}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default HealthReports;
