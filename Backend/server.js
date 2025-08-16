import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enhanced CORS configuration
app.use(cors({
  origin: 'http://localhost:4000',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type']
}));

app.use(express.json());

// MongoDB Schema
const quoteSchema = new mongoose.Schema({
  text: {
    type: String,
    required: true,
    trim: true,
    minlength: 1
  }
}, { timestamps: true });

const Quote = mongoose.model('Quote', quoteSchema);

// Routes
app.get('/', (req, res) => {
  res.send('Quote Nest API');
});

// Get all quotes
app.get('/api/quotes', async (req, res) => {
  try {
    const quotes = await Quote.find().sort({ createdAt: -1 });
    res.status(200).json(quotes);
  } catch (error) {
    console.error('Error fetching quotes:', error);
    res.status(500).json({ 
      error: 'Error fetching quotes',
      details: error.message 
    });
  }
});

// Create new quote
app.post('/api/quotes', async (req, res) => {
  try {
    const { text } = req.body;
    
    if (!text || typeof text !== 'string' || text.trim() === '') {
      return res.status(400).json({ error: 'Invalid quote text' });
    }
    
    const created = await Quote.create({ text: text.trim() });
    res.status(201).json(created);
    
  } catch (error) {
    console.error('Error creating quote:', error);
    res.status(500).json({ 
      error: 'Failed to create quote',
      details: error.message 
    });
  }
});

// Update quote
app.put('/api/quotes/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { text } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid quote ID' });
    }

    if (!text || typeof text !== 'string' || text.trim() === '') {
      return res.status(400).json({ error: 'Invalid quote text' });
    }

    const updated = await Quote.findByIdAndUpdate(
      id, 
      { text: text.trim() }, 
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ error: 'Quote not found' });
    }

    res.status(200).json(updated);
    
  } catch (error) {
    console.error('Error updating quote:', error);
    res.status(500).json({ 
      error: 'Failed to update quote',
      details: error.message 
    });
  }
});

// Delete quote
app.delete('/api/quotes/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid quote ID' });
    }

    const deleted = await Quote.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ error: 'Quote not found' });
    }

    res.status(200).json({ 
      message: 'Quote deleted successfully',
      deletedQuote: deleted 
    });
    
  } catch (error) {
    console.error('Error deleting quote:', error);
    res.status(500).json({ 
      error: 'Failed to delete quote',
      details: error.message 
    });
  }
});

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB successfully');
    // Start the server only after DB connection is established
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });

export default app;