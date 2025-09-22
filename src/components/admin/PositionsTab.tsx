import { useState } from 'react';
import { motion } from 'framer-motion';
import { FaEdit, FaTrash, FaPlus } from 'react-icons/fa';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

type Position = {
  id: string;
  title: string;
  description: string;
  image_url?: string;
  created_at: string;
};

type PositionsTabProps = {
  positions: Position[];
  loading: boolean;
  onAddPosition: (position: Omit<Position, 'id' | 'created_at'>) => Promise<void>;
  onUpdatePosition: (id: string, position: Partial<Position>) => Promise<void>;
  onDeletePosition: (id: string) => Promise<void>;
};

const PositionsTab = ({
  positions,
  loading,
  onAddPosition,
  onUpdatePosition,
  onDeletePosition
}: PositionsTabProps) => {
  const [showForm, setShowForm] = useState(false);
  const [editingPosition, setEditingPosition] = useState<Position | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
  });
  const [formLoading, setFormLoading] = useState(false);

  const handleOpenForm = (position?: Position) => {
    if (position) {
      setEditingPosition(position);
      setFormData({
        title: position.title,
        description: position.description,
      });
    } else {
      setEditingPosition(null);
      setFormData({
        title: '',
        description: '',
      });
    }
    setShowForm(true);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);

    try {
      if (editingPosition) {
        await onUpdatePosition(editingPosition.id, formData);
      } else {
        await onAddPosition(formData);
      }
      setShowForm(false);
    } catch (error) {
      console.error('Error saving position:', error);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this position? This will also delete all candidates in this position.')) {
      try {
        await onDeletePosition(id);
      } catch (error) {
        console.error('Error deleting position:', error);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[300px]">
        <LoadingSpinner size="lg" variant="dots" text="Loading positions..." />
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">Positions & Awards</h2>
        <Button 
          variant="primary" 
          size="sm" 
          className="flex items-center gap-1"
          onClick={() => handleOpenForm()}
        >
          <FaPlus /> Add Position
        </Button>
      </div>

      {positions.length === 0 ? (
        <Card variant="bordered" className="p-8 text-center">
          <h3 className="text-xl font-semibold mb-2">No Positions Available</h3>
          <p className="text-gray-600 mb-4">You haven't added any positions or awards yet.</p>
          <Button 
            variant="primary"
            onClick={() => handleOpenForm()}
          >
            Create Your First Position
          </Button>
        </Card>
      ) : (
        <div className="space-y-4">
          {positions.map((position) => (
            <motion.div 
              key={position.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <Card variant="bordered" className="p-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between">
                  <div className="flex-grow mb-3 md:mb-0">
                    <h3 className="font-semibold text-lg text-primary">{position.title}</h3>
                    <p className="text-gray-600 mt-1">{position.description}</p>
                    <p className="text-sm text-gray-500 mt-2">
                      Created: {new Date(position.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex gap-2 self-end md:self-center">
                    <Button 
                      variant="ghost"
                      size="sm"
                      onClick={() => handleOpenForm(position)}
                      className="text-blue-600"
                    >
                      <FaEdit className="md:mr-1" />
                      <span className="hidden md:inline">Edit</span>
                    </Button>
                    <Button 
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(position.id)}
                      className="text-red-600"
                    >
                      <FaTrash className="md:mr-1" />
                      <span className="hidden md:inline">Delete</span>
                    </Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {showForm && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
          onClick={() => setShowForm(false)}
        >
          <Card 
            variant="elevated" 
            className="w-full max-w-md p-6"
            onClick={e => e.stopPropagation()}
          >
            <h2 className="text-xl font-bold mb-4">
              {editingPosition ? 'Edit Position' : 'Add Position'}
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Title
                  </label>
                  <Input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="Position Title"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Position Description"
                    className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary h-24"
                    required
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 mt-6">
                <Button 
                  type="button"
                  variant="ghost" 
                  onClick={() => setShowForm(false)}
                  disabled={formLoading}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  variant="primary"
                  disabled={formLoading}
                >
                  {formLoading ? (
                    <>
                      <LoadingSpinner size="sm" className="mr-2" />
                      Saving...
                    </>
                  ) : (
                    editingPosition ? 'Update Position' : 'Add Position'
                  )}
                </Button>
              </div>
            </form>
          </Card>
        </motion.div>
      )}
    </div>
  );
};

export default PositionsTab;
