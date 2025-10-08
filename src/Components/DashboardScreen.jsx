import React, { useState } from 'react';
import PatientLookup from './PatientLookup';
import PatientOverview from './PatientOverview';
import HealthReports from './HealthReports';
import DiabetesData from './DiabetesData';

const DashboardScreen = ({ onLogout, showNotification }) => {
    const [selectedFile, setSelectedFile] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const [analysisResults, setAnalysisResults] = useState(null);
    const [activeTab, setActiveTab] = useState('lookup');
    const [selectedPatient, setSelectedPatient] = useState(null);



    const handleFileUpload = (event) => {
        const file = event.target.files[0];
        if (file) {
            if (file.size > 10 * 1024 * 1024) { // 10MB limit
                showNotification('File size too large. Please upload a file smaller than 10MB.', 'error');
                return;
            }
            setSelectedFile(file);
            showNotification('File selected successfully!', 'success');
        }
    };

    const handleUploadSubmit = async (event) => {
        event.preventDefault();
        if (!selectedFile) {
            showNotification('Please select a file to upload.', 'error');
            return;
        }

        setIsUploading(true);
        showNotification('Uploading health report for AI analysis...', 'info');

        // Simulate upload and AI analysis
        setTimeout(() => {
            setIsUploading(false);
            setSelectedFile(null);
            setAnalysisResults({
                reportId: `RPT-${Date.now()}`,
                fileName: selectedFile.name,
                uploadDate: new Date().toISOString().split('T')[0],
                aiAnalysis: {
                    summary: "AI analysis completed successfully. Report shows normal parameters with minor variations.",
                    recommendations: [
                        "Continue current medication regimen",
                        "Schedule follow-up in 3 months",
                        "Maintain healthy lifestyle habits"
                    ],
                    riskFactors: "Low risk profile detected",
                    nextSteps: "Regular monitoring recommended"
                }
            });
            showNotification('Health report analyzed successfully!', 'success');
        }, 3000);
    };

        const handleQuickAction = (action) => {
        showNotification(`${action} would open here`, 'info');
    };

    const handlePatientSelect = (patient) => {
        setSelectedPatient(patient);
        setActiveTab('overview');
        showNotification(`Patient ${patient.name} selected successfully!`, 'success');
    };
    
    return (
        <div className="min-h-[100vh] dashboard-bg">
            {/* Header */}
            <header className="bg-white/95 backdrop-blur-sm shadow-sm border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <div className="flex items-center space-x-4">
                            <div className="flex items-center space-x-2">
                                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                    </svg>
                                </div>
                                <span className="text-xl font-semibold text-gray-800">HealthAI Platform</span>
                            </div>
                            <span className="text-sm text-gray-500 hidden sm:inline">Patient Health Dashboard</span>
                        </div>
                        <div className="flex items-center space-x-4">
                            <span className="text-sm text-gray-600 hidden sm:inline">
                                {selectedPatient ? `Patient: ${selectedPatient.name}` : 'Welcome to HealthAI'}
                            </span>
                            <button onClick={onLogout} className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Tab Navigation */}
                <div className="flex space-x-1 bg-white/80 backdrop-blur-sm rounded-xl p-1 mb-8">
                    {[
                        { id: 'lookup', label: 'Patient Lookup', icon: '🔍' },
                        { id: 'overview', label: 'Patient Overview', icon: '📊' },
                        { id: 'upload', label: 'Upload Report', icon: '📁' },
                        { id: 'analysis', label: 'AI Analysis', icon: '🤖' },
                        { id: 'reports', label: 'Health Reports', icon: '📋' },
                        { id: 'diabetes', label: 'Diabetes Data', icon: '🩸' }
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            disabled={tab.id !== 'lookup' && !selectedPatient}
                            className={`flex-1 flex items-center justify-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                                activeTab === tab.id
                                    ? 'bg-blue-600 text-white shadow-sm'
                                    : !selectedPatient && tab.id !== 'lookup'
                                    ? 'text-gray-400 cursor-not-allowed'
                                    : 'text-gray-600 hover:text-gray-800 hover:bg-white/50'
                            }`}
                        >
                            <span>{tab.icon}</span>
                            <span>{tab.label}</span>
                        </button>
                    ))}
                </div>

                {/* Patient Lookup Tab */}
                {activeTab === 'lookup' && (
                    <div className="max-w-4xl mx-auto">
                        <PatientLookup onPatientSelect={handlePatientSelect} showNotification={showNotification} />
                    </div>
                )}

                {/* Patient Overview Tab */}
                {activeTab === 'overview' && selectedPatient && (
                    <PatientOverview patient={selectedPatient} />
                )}

                {/* Upload Report Tab */}
                {activeTab === 'upload' && selectedPatient && (
                    <div className="space-y-8">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            {/* Upload Column */}
                            <div className="bg-white/90 glass-effect p-8 rounded-2xl shadow-sm border border-gray-100 card-hover">
                                <div className="text-center mb-8">
                                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                                        </svg>
                                    </div>
                                    <h2 className="text-2xl font-semibold text-gray-800 mb-2">Upload Health Report</h2>
                                    <p className="text-gray-600">Upload medical reports for {selectedPatient.name} (ID: {selectedPatient.id})</p>
                                </div>
                                <form onSubmit={handleUploadSubmit} className="space-y-6">
                                    <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-blue-400 transition-colors">
                                        <input
                                            type="file"
                                            onChange={handleFileUpload}
                                            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                                            className="hidden"
                                            id="file-upload"
                                            disabled={isUploading}
                                        />
                                        <label htmlFor="file-upload" className="cursor-pointer">
                                            <div className="space-y-4">
                                                <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                                                    <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                                </svg>
                                                <div>
                                                    <p className="text-lg font-medium text-gray-700">
                                                        {selectedFile ? selectedFile.name : 'Click to upload or drag and drop'}
                                                    </p>
                                                    <p className="text-sm text-gray-500">PDF, JPG, PNG, DOC up to 10MB</p>
                                                </div>
                                            </div>
                                        </label>
                                    </div>
                                    {selectedFile && (
                                        <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                                            <div className="flex items-center space-x-3">
                                                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                </svg>
                                                <div>
                                                    <p className="text-sm font-medium text-green-800">File selected: {selectedFile.name}</p>
                                                    <p className="text-xs text-green-600">Size: {(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                    <button
                                        type="submit"
                                        disabled={!selectedFile || isUploading}
                                        className="btn-hover w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {isUploading ? (
                                            <>
                                                <svg className="animate-spin -mr-1 ml-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                </svg>
                                                Analyzing with AI...
                                            </>
                                        ) : (
                                            'Upload & Analyze Report'
                                        )}
                                    </button>
                                </form>
                            </div>
                            {/* Manual Entry Column */}
                            <div className="bg-white/90 glass-effect p-8 rounded-2xl shadow-sm border border-gray-100 card-hover">
                                <div className="text-center mb-8">
                                    <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <svg className="w-8 h-8 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v8m4-4H8" />
                                        </svg>
                                    </div>
                                    <h2 className="text-2xl font-semibold text-gray-800 mb-2">Manual Entry</h2>
                                    <p className="text-gray-600">Enter key observations for {selectedPatient.name}</p>
                                </div>
                                <form onSubmit={(e) => { e.preventDefault(); showNotification('Manual entry saved (demo).', 'success'); }} className="space-y-6">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                                            <input type="text" placeholder="e.g., Routine Checkup" className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500" required />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
                                            <input type="date" className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500" required />
                                        </div>
                                        <div className="sm:col-span-2">
                                            <label className="block text-sm font-medium text-gray-700 mb-2">Notes</label>
                                            <textarea rows="5" placeholder="Enter observations, symptoms, vitals..." className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500" required></textarea>
                                        </div>
                                    </div>
                                    <button type="submit" className="btn-hover w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500">
                                        Save Manual Entry
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                )}

                {/* AI Analysis Tab */}
                {activeTab === 'analysis' && selectedPatient && (
                    <div className="space-y-8">
                        {analysisResults ? (
                            <div className="bg-white/90 glass-effect p-6 rounded-2xl shadow-sm border border-gray-100 card-hover">
                                <div className="flex items-center justify-between mb-6">
                                    <h2 className="text-2xl font-semibold text-gray-800">AI Analysis Results</h2>
                                    <span className="text-sm text-gray-500">Report ID: {analysisResults.reportId}</span>
                                </div>
                                
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    <div className="space-y-4">
                                        <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                                            <h3 className="text-lg font-semibold text-blue-900 mb-2">Analysis Summary</h3>
                                            <p className="text-blue-800">{analysisResults.aiAnalysis.summary}</p>
                                        </div>
                                        
                                        <div className="bg-green-50 rounded-xl p-4 border border-green-100">
                                            <h3 className="text-lg font-semibold text-green-900 mb-2">Risk Assessment</h3>
                                            <p className="text-green-800">{analysisResults.aiAnalysis.riskFactors}</p>
                                        </div>
                                    </div>
                                    
                                    <div className="space-y-4">
                                        <div className="bg-purple-50 rounded-xl p-4 border border-purple-100">
                                            <h3 className="text-lg font-semibold text-purple-900 mb-2">Recommendations</h3>
                                            <ul className="space-y-2">
                                                {analysisResults.aiAnalysis.recommendations.map((rec, index) => (
                                                    <li key={index} className="flex items-start space-x-2">
                                                        <span className="text-purple-600 mt-1">•</span>
                                                        <span className="text-purple-800">{rec}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                        
                                        <div className="bg-yellow-50 rounded-xl p-4 border border-yellow-100">
                                            <h3 className="text-lg font-semibold text-yellow-900 mb-2">Next Steps</h3>
                                            <p className="text-yellow-800">{analysisResults.aiAnalysis.nextSteps}</p>
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="mt-6 pt-6 border-t border-gray-200">
                                    <div className="flex items-center justify-between text-sm text-gray-600">
                                        <span>File: {analysisResults.fileName}</span>
                                        <span>Analyzed: {analysisResults.uploadDate}</span>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="bg-white/90 glass-effect p-8 rounded-2xl shadow-sm border border-gray-100 card-hover text-center">
                                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                                    </svg>
                                </div>
                                <h3 className="text-xl font-semibold text-gray-800 mb-2">No Analysis Available</h3>
                                <p className="text-gray-600 mb-4">Upload a health report to get AI-powered analysis and insights.</p>
                                <button
                                    onClick={() => setActiveTab('upload')}
                                    className="btn-hover inline-flex items-center px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                                >
                                    Upload Report
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {/* Health Reports Tab */}
                {activeTab === 'reports' && selectedPatient && (
                    <HealthReports patient={selectedPatient} showNotification={showNotification} />
                )}

                {/* Diabetes Data Tab */}
                {activeTab === 'diabetes' && (
                    <DiabetesData />
                )}
            </main>
        </div>
    );
};

export default DashboardScreen;