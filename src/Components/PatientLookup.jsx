import React, { useState } from 'react';
import { healthDataService } from '../services/healthDataService';

const PatientLookup = ({ onPatientSelect, showNotification }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);

    const handleSearch = (event) => {
        event.preventDefault();
        const query = searchQuery.trim();
        
        if (!query) {
            showNotification('Please enter a patient ID or name to search.', 'error');
            return;
        }

        setIsSearching(true);
        
        // Simulate API delay
        setTimeout(() => {
            const results = healthDataService.searchPatients(query);
            setSearchResults(results);
            setIsSearching(false);
            
            if (results.length === 0) {
                showNotification('No patients found with the provided search criteria.', 'info');
            } else {
                showNotification(`Found ${results.length} patient(s) matching your search.`, 'success');
            }
        }, 1000);
    };

    const handlePatientSelect = (patient) => {
        onPatientSelect(patient);
        setSearchQuery('');
        setSearchResults([]);
    };

    const availableIds = healthDataService.getAvailablePatientIds();

    return (
        <div className="bg-white/90 glass-effect p-6 rounded-2xl shadow-sm border border-gray-100 card-hover">
            <div className="mb-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-2">Patient Lookup</h3>
                <p className="text-sm text-gray-600">Search for a patient by ID or name to view their health records and analysis.</p>
            </div>

            <form onSubmit={handleSearch} className="space-y-4">
                <div>
                    <label htmlFor="patientSearch" className="block text-sm font-medium text-gray-700 mb-2">
                        Patient ID or Name
                    </label>
                    <div className="relative">
                        <input
                            id="patientSearch"
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="block w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                            placeholder="e.g. PAT001 or Sarah Johnson"
                        />
                        <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                            {isSearching && (
                                <svg className="animate-spin h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                            )}
                        </div>
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={isSearching}
                    className="btn-hover w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                >
                    {isSearching ? 'Searching...' : 'Search Patient'}
                </button>
            </form>

            {/* Available Patient IDs for testing */}
            <div className="mt-6 p-4 bg-gray-50 rounded-xl">
                <h4 className="text-sm font-medium text-gray-700 mb-2">Available Patient IDs for Testing:</h4>
                <div className="flex flex-wrap gap-2">
                    {availableIds.map((id) => (
                        <button
                            key={id}
                            onClick={() => setSearchQuery(id)}
                            className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition-colors"
                        >
                            {id}
                        </button>
                    ))}
                </div>
            </div>

            {/* Search Results */}
            {searchResults.length > 0 && (
                <div className="mt-6">
                    <h4 className="text-sm font-medium text-gray-700 mb-3">Search Results:</h4>
                    <div className="space-y-3">
                        {searchResults.map((patient) => (
                            <div
                                key={patient.id}
                                className="bg-gray-50 rounded-xl p-4 border border-gray-200 hover:bg-gray-100 transition-colors cursor-pointer"
                                onClick={() => handlePatientSelect(patient)}
                            >
                                <div className="flex items-center justify-between">
                                    <div>
                                        <div className="flex items-center space-x-2">
                                            <span className="font-medium text-gray-800">{patient.name}</span>
                                            <span className="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-800">
                                                {patient.id}
                                            </span>
                                        </div>
                                        <div className="text-sm text-gray-600 mt-1">
                                            {patient.age} years • {patient.gender} • {patient.smoking_history} smoker
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-sm text-gray-600">Last Checkup</div>
                                        <div className="text-xs text-gray-500">{patient.lastCheckup}</div>
                                    </div>
                                </div>
                                
                                {/* Health Status Indicators */}
                                <div className="mt-3 flex flex-wrap gap-2">
                                    {patient.diabetes && (
                                        <span className="text-xs px-2 py-1 rounded-full bg-red-100 text-red-800">Diabetes</span>
                                    )}
                                    {patient.hypertension && (
                                        <span className="text-xs px-2 py-1 rounded-full bg-orange-100 text-orange-800">Hypertension</span>
                                    )}
                                    {patient.heart_disease && (
                                        <span className="text-xs px-2 py-1 rounded-full bg-purple-100 text-purple-800">Heart Disease</span>
                                    )}
                                    {patient.smoking_history === "current" && (
                                        <span className="text-xs px-2 py-1 rounded-full bg-yellow-100 text-yellow-800">Current Smoker</span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default PatientLookup;
