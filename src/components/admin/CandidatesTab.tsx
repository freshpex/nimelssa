import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaPlus } from 'react-icons/fa';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Input from '../ui/Input';
import LoadingSpinner from '../ui/LoadingSpinner';
import ImageUpload from '../ui/ImageUpload';

type Position = {
  id: string;
  title: string;
  description: string;
  image_url?: string;
  created_at: string;
};

type Candidate = {
  id: string;
  name: string;
  bio?: string;
  image_url?: string;
  votes: number;
  position_id: string;
  positions?: {
    title: string;
  };
  created_at: string;
};

type CandidateForm = {
  name: string;
  position: string;
  bio: string;
  image_url: string | null;
};

type CandidatesTabProps = {
  candidates: Candidate[];
  positions: Position[];
  loading: boolean;
  onAddCandidate?: (candidate: Omit<Candidate, 'id' | 'created_at' | 'votes'>) => Promise<void>;
  onUpdateCandidate?: (id: string, candidate: Partial<Candidate>) => Promise<void>;
  onDeleteCandidate?: (id: string) => Promise<void>;
};

const CandidatesTab = ({
  candidates,
  positions,
  loading,
  onAddCandidate,
  onUpdateCandidate,
  onDeleteCandidate
}: CandidatesTabProps) => {
  const [showForm, setShowForm] = useState(false);
  const [editingCandidate, setEditingCandidate] = useState<Candidate | null>(null);
  const [formData, setFormData] = useState<CandidateForm>({
    name: '',
    position: '',
    bio: '',
    image_url: null,
  });
  const [formLoading, setFormLoading] = useState(false);
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleOpenForm = (candidate?: Candidate) => {
    if (candidate) {
      setEditingCandidate(candidate);
      setFormData({
        name: candidate.name,
        position: candidate.position_id,
        bio: candidate.bio || '',
        image_url: candidate.image_url || null,
      });
    } else {
      setEditingCandidate(null);
      setFormData({
        name: '',
        position: '',
        bio: '',
        image_url: null,
      });
    }
    setShowForm(true);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onAddCandidate && !onUpdateCandidate) return;

    // First check if image is still uploading
    const spinnerElements = document.querySelectorAll('.animate-spin');
    if (spinnerElements && spinnerElements.length > 0) {
      console.warn('Image still uploading, delaying form submission');
      alert('Please wait for image upload to complete');
      return;
    }

    // Disable form and buttons to prevent multiple submissions
    setFormLoading(true);

    try {
      console.log('Submitting form with data:', formData);
      
      let result;
      
      if (editingCandidate && onUpdateCandidate) {
        console.log('Updating existing candidate:', editingCandidate.id);
        result = await onUpdateCandidate(editingCandidate.id, {
          name: formData.name,
          position_id: formData.position,
          bio: formData.bio,
          image_url: formData.image_url || undefined,
        });
      } else if (onAddCandidate) {
        console.log('Creating new candidate');
        result = await onAddCandidate({
          name: formData.name,
          position_id: formData.position,
          bio: formData.bio,
          image_url: formData.image_url || undefined,
        });
      }
      
      console.log('Operation completed, result:', result);
      
      // Show success message briefly before closing modal
      const action = editingCandidate ? 'updated' : 'added';
      setSuccessMessage(`Candidate successfully ${action}!`);
      
      // Close modal and reset form after a brief delay to show success message
      setTimeout(() => {
        console.log('Closing form modal');
        setShowForm(false);
        setSuccessMessage(null);
        
        // Reset form data for next time
        setFormData({
          name: '',
          position: '',
          bio: '',
          image_url: null,
        });
      }, 1000);
    } catch (error) {
      console.error('Error saving candidate:', error);
      // Display user-friendly error
      const errorMessage = error instanceof Error 
        ? error.message 
        : typeof error === 'string' 
          ? error 
          : 'Unknown error occurred';
      
      alert(`Error saving candidate: ${errorMessage}`);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (candidate: Candidate) => {
    if (!onDeleteCandidate) return;
    
    if (window.confirm(`Are you sure you want to delete ${candidate.name}?`)) {
      setLoadingAction(`Deleting ${candidate.name}...`);
      try {
        await onDeleteCandidate(candidate.id);
      } catch (error) {
        console.error('Error deleting candidate:', error);
        alert('Failed to delete candidate');
      } finally {
        setLoadingAction(null);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[300px]">
        <LoadingSpinner size="lg" variant="dots" text="Loading candidates..." />
      </div>
    );
  }

  return (
    <div>
      <Card variant="elevated">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Manage Candidates</h3>
          <Button 
            variant="primary" 
            size="sm"
            onClick={() => handleOpenForm()}
          >
            <FaPlus className="mr-1" />
            Add Candidate
          </Button>
        </div>
        
        {/* Mobile Card View (shown on small screens) */}
        <div className="md:hidden">
          {candidates.length === 0 ? (
            <div className="text-center p-4 text-gray-500">
              No candidates found. Add your first candidate to get started.
            </div>
          ) : (
            <div className="space-y-4">
              {candidates.map((candidate) => (
                <Card key={candidate.id} variant="bordered" className="p-4">
                  <div className="flex items-start">
                    <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center mr-3 flex-shrink-0">
                      {candidate.image_url ? (
                        <img 
                          src={candidate.image_url} 
                          alt={candidate.name}
                          className="w-full h-full object-cover rounded-full" 
                        />
                      ) : (
                        <span className="font-bold text-lg text-gray-400">
                          {candidate.name.charAt(0)}
                        </span>
                      )}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900">{candidate.name}</h4>
                      <div className="mt-1 space-y-1">
                        <div className="text-sm">
                          <span className="text-gray-500">Position:</span>{" "}
                          <span className="font-medium text-gray-900">
                            {candidate.positions ? candidate.positions.title : "Unknown"}
                          </span>
                        </div>
                        <div className="text-sm">
                          <span className="text-gray-500">Votes:</span>{" "}
                          <span className="font-medium text-gray-900">{candidate.votes}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 flex justify-end space-x-2">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="flex-1"
                      onClick={() => handleOpenForm(candidate)}
                    >
                      Edit
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="flex-1 text-red-500"
                      onClick={() => handleDelete(candidate)}
                      disabled={loadingAction !== null}
                    >
                      Delete
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
        
        {/* Desktop Table View (hidden on small screens) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Position</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Votes</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {candidates.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-4 text-center text-gray-500">
                    No candidates found. Add your first candidate to get started.
                  </td>
                </tr>
              ) : (
                candidates.map((candidate) => (
                  <tr key={candidate.id}>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center mr-3">
                          {candidate.image_url ? (
                            <img 
                              src={candidate.image_url} 
                              alt={candidate.name}
                              className="w-full h-full object-cover rounded-full" 
                            />
                          ) : (
                            <span className="font-bold text-gray-400">
                              {candidate.name.charAt(0)}
                            </span>
                          )}
                        </div>
                        <span className="font-medium">{candidate.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {candidate.positions ? candidate.positions.title : "Unknown"}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {candidate.votes}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="mr-2"
                        onClick={() => handleOpenForm(candidate)}
                      >
                        Edit
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="text-red-500"
                        onClick={() => handleDelete(candidate)}
                        disabled={loadingAction !== null}
                      >
                        Delete
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
      
      {/* Candidate Form Modal */}
      <AnimatePresence>
        {showForm && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black z-40"
              onClick={() => {
                // Only allow closing via backdrop if not in the middle of saving
                if (!formLoading) {
                  setShowForm(false);
                }
              }}
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="fixed inset-0 flex items-center justify-center z-50 p-4"
              onClick={(e) => e.stopPropagation()}
            >
              <Card variant="elevated" className="w-full max-w-md" onClick={(e) => e.stopPropagation()}>
                <h3 className="text-lg font-semibold mb-4">
                  {editingCandidate ? 'Edit Candidate' : 'Add New Candidate'}
                </h3>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                  <Input
                    label="Candidate Name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    fullWidth
                    placeholder="Full name of the candidate"
                    required
                    disabled={formLoading}
                  />
                  
                  <div>
                    <label htmlFor="position" className="block text-sm font-medium text-gray-700 mb-1">
                      Position
                    </label>
                    <select
                      id="position"
                      name="position"
                      value={formData.position}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                      required
                      disabled={formLoading}
                    >
                      <option value="">Select a position</option>
                      {positions.map(position => (
                        <option key={position.id} value={position.id}>{position.title}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label htmlFor="bio" className="block text-sm font-medium text-gray-700 mb-1">
                      Bio
                    </label>
                    <textarea
                      id="bio"
                      name="bio"
                      value={formData.bio}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                      rows={3}
                      placeholder="Brief bio of the candidate"
                      disabled={formLoading}
                    />
                  </div>
                  
                  <div className="pt-4">
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Candidate Image (optional)
                    </label>
                    <ImageUpload
                      value={formData.image_url}
                      onChange={(url) => setFormData(prev => ({ ...prev, image_url: url }))}
                      folder="candidates"
                      maxWidth={150}
                      maxHeight={150}
                      disabled={formLoading}
                    />
                  </div>
                  
                  {/* Success message */}
                  {successMessage && (
                    <div className="bg-green-50 p-3 rounded-md text-green-700 text-center mb-2 mt-2">
                      {successMessage}
                    </div>
                  )}
                  
                  <div className="flex justify-end space-x-3 pt-4">
                    <Button 
                      type="button"
                      variant="outline" 
                      onClick={() => !formLoading && setShowForm(false)}
                      disabled={formLoading || successMessage !== null}
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit"
                      variant="primary"
                      disabled={formLoading || successMessage !== null}
                    >
                      {formLoading ? (
                        <>
                          <LoadingSpinner size="sm" className="mr-2" />
                          Saving...
                        </>
                      ) : successMessage ? (
                        'Done!'
                      ) : (
                        editingCandidate ? 'Update Candidate' : 'Save Candidate'
                      )}
                    </Button>
                  </div>
                </form>
              </Card>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CandidatesTab;