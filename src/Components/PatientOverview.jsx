import React from 'react';
import { healthDataService } from '../services/healthDataService';

const PatientOverview = ({ patient }) => {
    if (!patient) return null;

    const vitals = healthDataService.getPatientVitals(patient.id);

    return (
        <div className="space-y-6">
            {/* Patient Info Card */}
            <div className="bg-white/90 glass-effect p-6 rounded-2xl shadow-sm border border-gray-100 card-hover">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                        </div>
                        <div>
                            <h2 className="text-2xl font-semibold text-gray-800">{patient.name}</h2>
                            <p className="text-sm text-gray-500">Patient ID: {patient.id}</p>
                        </div>
                    </div>
                    <div className="text-right">
                        <span className="text-sm text-gray-500">Last updated</span>
                        <div className="text-sm font-medium text-gray-800">{patient.lastCheckup}</div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                        <div className="text-sm text-blue-600 font-medium">Age</div>
                        <div className="text-lg font-semibold text-gray-800">{patient.age} years</div>
                    </div>
                    <div className="bg-green-50 rounded-xl p-4 border border-green-100">
                        <div className="text-sm text-green-600 font-medium">Gender</div>
                        <div className="text-lg font-semibold text-gray-800">{patient.gender}</div>
                    </div>
                    <div className="bg-purple-50 rounded-xl p-4 border border-purple-100">
                        <div className="text-sm text-purple-600 font-medium">BMI</div>
                        <div className="text-lg font-semibold text-gray-800">{patient.bmi.toFixed(1)}</div>
                    </div>
                    <div className="bg-yellow-50 rounded-xl p-4 border border-yellow-100">
                        <div className="text-sm text-yellow-600 font-medium">Smoking</div>
                        <div className="text-lg font-semibold text-gray-800 capitalize">{patient.smoking_history}</div>
                    </div>
                </div>

                {/* Health Status Indicators */}
                <div className="flex flex-wrap gap-2">
                    {patient.diabetes && (
                        <span className="text-xs px-3 py-1 rounded-full bg-red-100 text-red-800 font-medium">Diabetes</span>
                    )}
                    {patient.hypertension && (
                        <span className="text-xs px-3 py-1 rounded-full bg-orange-100 text-orange-800 font-medium">Hypertension</span>
                    )}
                    {patient.heart_disease && (
                        <span className="text-xs px-3 py-1 rounded-full bg-purple-100 text-purple-800 font-medium">Heart Disease</span>
                    )}
                    {patient.smoking_history === "current" && (
                        <span className="text-xs px-3 py-1 rounded-full bg-yellow-100 text-yellow-800 font-medium">Current Smoker</span>
                    )}
                    {patient.HbA1c_level > 6.5 && (
                        <span className="text-xs px-3 py-1 rounded-full bg-pink-100 text-pink-800 font-medium">High HbA1c</span>
                    )}
                    {patient.blood_glucose_level > 140 && (
                        <span className="text-xs px-3 py-1 rounded-full bg-indigo-100 text-indigo-800 font-medium">High Glucose</span>
                    )}
                </div>
            </div>

            {/* Vitals Grid */}
            <div>
                <h3 className="text-xl font-semibold text-gray-800 mb-4">Current Vitals</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {vitals.map((vital) => (
                        <div key={vital.label} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 card-hover dashboard-card">
                            <div className="flex items-center justify-between mb-2">
                                <div className="text-sm text-gray-500">{vital.label}</div>
                                <span className={`text-xs font-medium px-2 py-1 rounded-full ${vital.color} bg-opacity-10`}>
                                    {vital.status}
                                </span>
                            </div>
                            <div className="text-2xl font-semibold text-gray-800">{vital.value}</div>
                            <div className="text-xs text-gray-600 mt-1">Trend: {vital.trend}</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Health Metrics Summary */}
            <div className="bg-white/90 glass-effect p-6 rounded-2xl shadow-sm border border-gray-100 card-hover">
                <h3 className="text-xl font-semibold text-gray-800 mb-4">Health Metrics Summary</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <h4 className="text-lg font-medium text-gray-700 mb-3">Key Measurements</h4>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600">Blood Glucose</span>
                                <span className={`font-medium ${patient.blood_glucose_level > 140 ? 'text-red-600' : 'text-green-600'}`}>
                                    {patient.blood_glucose_level} mg/dL
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600">HbA1c Level</span>
                                <span className={`font-medium ${patient.HbA1c_level > 6.5 ? 'text-red-600' : 'text-green-600'}`}>
                                    {patient.HbA1c_level}%
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600">BMI</span>
                                <span className={`font-medium ${patient.bmi > 30 ? 'text-red-600' : patient.bmi > 25 ? 'text-yellow-600' : 'text-green-600'}`}>
                                    {patient.bmi.toFixed(1)}
                                </span>
                            </div>
                        </div>
                    </div>
                    <div>
                        <h4 className="text-lg font-medium text-gray-700 mb-3">Risk Assessment</h4>
                        <div className="space-y-2">
                            {patient.diabetes && (
                                <div className="flex items-center space-x-2">
                                    <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                                    <span className="text-sm text-gray-700">Diabetes risk: High</span>
                                </div>
                            )}
                            {patient.hypertension && (
                                <div className="flex items-center space-x-2">
                                    <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                                    <span className="text-sm text-gray-700">Cardiovascular risk: Elevated</span>
                                </div>
                            )}
                            {patient.heart_disease && (
                                <div className="flex items-center space-x-2">
                                    <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                                    <span className="text-sm text-gray-700">Heart disease: Present</span>
                                </div>
                            )}
                            {patient.smoking_history === "current" && (
                                <div className="flex items-center space-x-2">
                                    <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                                    <span className="text-sm text-gray-700">Lung health: At risk</span>
                                </div>
                            )}
                            {!patient.diabetes && !patient.hypertension && !patient.heart_disease && patient.smoking_history !== "current" && (
                                <div className="flex items-center space-x-2">
                                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                    <span className="text-sm text-gray-700">Overall risk: Low</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PatientOverview;
