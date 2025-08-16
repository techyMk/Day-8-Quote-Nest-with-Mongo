import { useState, useEffect } from 'react';
import axios from 'axios';
import { Toaster, toast } from 'sonner';
import { Button } from './components/ui/button';
import { Input } from './components/ui/input';
import { Textarea } from './components/ui/textarea';
import { Card, CardContent } from './components/ui/card';

interface Quote {
  _id: string;
  text: string;
  createdAt: string;
  updatedAt: string;
}

export default function App() {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [newQuote, setNewQuote] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const API_URL = 'http://localhost:4000/api/quotes';

  useEffect(() => {
    fetchQuotes();
  }, []);

  const fetchQuotes = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await axios.get(API_URL);
      
      // Ensure we always set an array, even if response.data is undefined
      const receivedQuotes = Array.isArray(response.data) ? response.data : [];
      setQuotes(receivedQuotes);
      
      if (receivedQuotes.length === 0) {
        toast.info('No quotes found. Add your first quote!');
      }
    } catch (err) {
      console.error('Fetch error:', err);
      setError('Failed to load quotes. Please try again.');
      toast.error('Failed to fetch quotes');
    } finally {
      setIsLoading(false);
    }
  };

  const addQuote = async () => {
    if (!newQuote.trim()) {
      toast.warning('Quote cannot be empty');
      return;
    }

    try {
      const response = await axios.post(API_URL, { text: newQuote });
      setQuotes([response.data, ...quotes]);
      setNewQuote('');
      toast.success('Quote added successfully');
    } catch (err) {
      console.error('Add error:', err);
      toast.error('Failed to add quote');
    }
  };

  const startEditing = (quote: Quote) => {
    setEditingId(quote._id);
    setEditText(quote.text);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditText('');
  };

  const updateQuote = async () => {
    if (!editText.trim()) {
      toast.warning('Quote cannot be empty');
      return;
    }

    try {
      const response = await axios.put(`${API_URL}/${editingId}`, { text: editText });
      setQuotes(quotes.map(quote => 
        quote._id === editingId ? response.data : quote
      ));
      cancelEditing();
      toast.success('Quote updated successfully');
    } catch (err) {
      console.error('Update error:', err);
      toast.error('Failed to update quote');
    }
  };

  const deleteQuote = async (id: string) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      setQuotes(quotes.filter(quote => quote._id !== id));
      toast.success('Quote deleted successfully');
    } catch (err) {
      console.error('Delete error:', err);
      toast.error('Failed to delete quote');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <Toaster position="top-center" richColors />
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Quote Nest</h1>
          <p className="text-lg text-gray-600">Your personal collection of inspiring quotes</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md mb-8">
          <div className="flex gap-2">
            <Input
              value={newQuote}
              onChange={(e) => setNewQuote(e.target.value)}
              placeholder="Add a new quote..."
              className="flex-1"
              onKeyDown={(e) => e.key === 'Enter' && addQuote()}
            />
            <Button onClick={addQuote}>Add Quote</Button>
          </div>
        </div>

        {error ? (
          <div className="text-center p-4 text-red-500">{error}</div>
        ) : isLoading ? (
          <div className="flex justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : quotes.length === 0 ? (
          <Card className="text-center p-8">
            <CardContent>
              <p className="text-gray-500">No quotes yet. Add your first quote!</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {quotes.map(quote => (
              <Card key={quote._id}>
                <CardContent className="pt-6">
                  {editingId === quote._id ? (
                    <div className="space-y-4">
                      <Textarea
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        className="min-h-[100px]"
                      />
                      <div className="flex justify-end space-x-2">
                        <Button variant="outline" onClick={cancelEditing}>
                          Cancel
                        </Button>
                        <Button onClick={updateQuote}>Save</Button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <p className="text-gray-800">{quote.text}</p>
                      <div className="flex justify-between items-center">
                        <p className="text-sm text-gray-500">
                          {new Date(quote.createdAt).toLocaleString()}
                        </p>
                        <div className="flex space-x-2">
                          <Button 
                            variant="outline" 
                            onClick={() => startEditing(quote)}
                          >
                            Edit
                          </Button>
                          <Button 
                            variant="destructive" 
                            onClick={() => deleteQuote(quote._id)}
                          >
                            Delete
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}