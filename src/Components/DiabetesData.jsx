import React, { useState, useEffect } from 'react';
import apiService from '../services/apiService';

const DiabetesData = () => {
  const [diabetesData, setDiabetesData] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState('');
  const [formData, setFormData] = useState({
    bloodGlucose: { fasting: { value: '', unit: 'mg/dL' }, postprandial: { value: '', unit: 'mg/dL' } },
    hba1c: { value: '', unit: '%' },
    insulinLevel: { value: '', unit: 'mIU/L' },
    symptoms: [],
    riskFactors: [],
    lifestyle: { diet: '', exercise: { frequency: '', duration: '', type: [] }, smoking: 'never', alcohol: 'never' }
  });
  const [datasetAnalysis, setDatasetAnalysis] = useState(null);
  const [statistics, setStatistics] = useState(null);

  useEffect(() => {
    fetchDiabetesData();
    fetchPatients();
    fetchStatistics();
  }, []);

  const fetchDiabetesData = async () => {
    try {
      setLoading(true);
      const response = await apiService.getDiabetesData();
      setDiabetesData(response.data || []);
    } catch (error) {
      setError('Failed to fetch diabetes data');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPatients = async () => {
    try {
      const response = await apiService.getPatients();
      setPatients(response.patients || []);
    } catch (error) {
      console.error('Error fetching patients:', error);
    }
  };

  const fetchStatistics = async () => {
    try {
      const response = await apiService.getDiabetesStatistics();
      setStatistics(response);
    } catch (error) {
      console.error('Error fetching statistics:', error);
    }
  };

  const handleInputChange = (field, value, subfield = null) => {
    setFormData(prev => {
      if (subfield) {
        return {
          ...prev,
          [field]: {
            ...prev[field],
            [subfield]: value
          }
        };
      }
      return {
        ...prev,
        [field]: value
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPatient) {
      setError('Please select a patient');
      return;
    }

    try {
      setLoading(true);
      const diabetesEntry = {
        patient: selectedPatient,
        ...formData
      };

      await apiService.createDiabetesData(diabetesEntry);
      setShowForm(false);
      setFormData({
        bloodGlucose: { fasting: { value: '', unit: 'mg/dL' }, postprandial: { value: '', unit: 'mg/dL' } },
        hba1c: { value: '', unit: '%' },
        insulinLevel: { value: '', unit: 'mIU/L' },
        symptoms: [],
        riskFactors: [],
        lifestyle: { diet: '', exercise: { frequency: '', duration: '', type: [] }, smoking: 'never', alcohol: 'never' }
      });
      setSelectedPatient('');
      fetchDiabetesData();
      fetchStatistics();
    } catch (error) {
      setError('Failed to create diabetes data entry');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = async (id) => {
    try {
      setLoading(true);
      await apiService.analyzeDiabetesData(id);
      fetchDiabetesData();
      fetchStatistics();
    } catch (error) {
      setError('Failed to analyze diabetes data');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkDataset = async () => {
    try {
      setLoading(true);
      const response = await apiService.checkDiabetesDataset();
      setDatasetAnalysis(response);
    } catch (error) {
      setError('Failed to check dataset');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = (prediction) => {
    switch (prediction) {
      case 'diabetic': return 'text-red-600 font-bold';
      case 'high_risk': return 'text-orange-600 font-semibold';
      case 'moderate_risk': return 'text-yellow-600 font-semibold';
      case 'low_risk': return 'text-green-600 font-semibold';
      default: return 'text-gray-600';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Diabetes Data Management</h1>
        
        {/* Statistics Cards */}
        {statistics && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white p-4 rounded-lg shadow border">
              <h3 className="text-sm font-medium text-gray-500">Total Records</h3>
              <p className="text-2xl font-bold text-gray-900">{statistics.summary.totalRecords || 0}</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow border">
              <h3 className="text-sm font-medium text-gray-500">High Risk</h3>
              <p className="text-2xl font-bold text-orange-600">{statistics.summary.highRiskCount || 0}</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow border">
              <h3 className="text-sm font-medium text-gray-500">Diabetic</h3>
              <p className="text-2xl font-bold text-red-600">{statistics.summary.diabeticCount || 0}</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow border">
              <h3 className="text-sm font-medium text-gray-500">Avg HbA1c</h3>
              <p className="text-2xl font-bold text-gray-900">
                {statistics.summary.avgHbA1c ? statistics.summary.avgHbA1c.toFixed(1) + '%' : 'N/A'}
              </p>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-4 mb-6">
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            {showForm ? 'Cancel' : 'Add New Entry'}
          </button>
          <button
            onClick={checkDataset}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            Check Dataset
          </button>
        </div>

        {/* Dataset Analysis Results */}
        {datasetAnalysis && (
          <div className="bg-white p-6 rounded-lg shadow border mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Dataset Analysis Results</h3>
            <div className="bg-gray-50 p-4 rounded border">
              <pre className="whitespace-pre-wrap text-sm text-gray-700">{datasetAnalysis.output}</pre>
            </div>
            {datasetAnalysis.analysis && datasetAnalysis.analysis.accuracy && (
              <div className="mt-4 p-4 bg-blue-50 rounded border">
                <p className="text-blue-800">
                  <strong>Model Accuracy:</strong> {(datasetAnalysis.analysis.accuracy * 100).toFixed(2)}%
                </p>
              </div>
            )}
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {/* Add New Entry Form */}
        {showForm && (
          <div className="bg-white p-6 rounded-lg shadow border mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Add New Diabetes Data Entry</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Patient</label>
                <select
                  value={selectedPatient}
                  onChange={(e) => setSelectedPatient(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="">Select a patient</option>
                  {patients.map(patient => (
                    <option key={patient._id} value={patient._id}>
                      {patient.firstName} {patient.lastName} ({patient.patientId})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Fasting Blood Glucose (mg/dL)</label>
                  <input
                    type="number"
                    value={formData.bloodGlucose.fasting.value}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      bloodGlucose: {
                        ...prev.bloodGlucose,
                        fasting: {
                          ...prev.bloodGlucose.fasting,
                          value: e.target.value
                        }
                      }
                    }))}
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., 120"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">HbA1c (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.hba1c.value}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      hba1c: { ...prev.hba1c, value: e.target.value }
                    }))}
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., 6.2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Diet</label>
                  <select
                    value={formData.lifestyle.diet}
                    onChange={(e) => handleInputChange('lifestyle', { ...formData.lifestyle, diet: e.target.value })}
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Select diet</option>
                    <option value="diabetic_diet">Diabetic Diet</option>
                    <option value="low_carb">Low Carb</option>
                    <option value="mediterranean">Mediterranean</option>
                    <option value="regular">Regular</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Exercise Frequency</label>
                  <select
                    value={formData.lifestyle.exercise.frequency}
                    onChange={(e) => handleInputChange('lifestyle', { 
                      ...formData.lifestyle, 
                      exercise: { ...formData.lifestyle.exercise, frequency: e.target.value }
                    })}
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Select frequency</option>
                    <option value="never">Never</option>
                    <option value="rarely">Rarely</option>
                    <option value="1_2_times_week">1-2 times/week</option>
                    <option value="3_4_times_week">3-4 times/week</option>
                    <option value="daily">Daily</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                >
                  Save Entry
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Diabetes Data Table */}
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <div className="px-4 py-5 sm:px-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900">Diabetes Data Records</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Patient</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fasting Glucose</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">HbA1c</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Risk Level</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {diabetesData.map((entry) => (
                  <tr key={entry._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {entry.patient?.firstName} {entry.patient?.lastName}
                      </div>
                      <div className="text-sm text-gray-500">{entry.patient?.patientId}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(entry.date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {entry.bloodGlucose?.fasting?.value ? 
                        `${entry.bloodGlucose.fasting.value} ${entry.bloodGlucose.fasting.unit}` : 
                        'N/A'
                      }
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {entry.hba1c?.value ? `${entry.hba1c.value}${entry.hba1c.unit}` : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getRiskColor(entry.aiAnalysis?.prediction)}`}>
                        {entry.aiAnalysis?.prediction || 'Not Analyzed'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => handleAnalyze(entry._id)}
                        className="text-blue-600 hover:text-blue-900 mr-3"
                      >
                        Analyze
                      </button>
                      <button className="text-green-600 hover:text-green-900">
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {diabetesData.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No diabetes data entries found. Add your first entry above.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DiabetesData;
