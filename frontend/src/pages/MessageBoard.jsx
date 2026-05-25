// axios sends HTTP requests to the Express backend
import axios from 'axios';
// useEffect runs code after render; useState stores data in the component
import { useEffect, useState } from 'react';
import { API_URL } from '../api.js';
import MessageForm from '../components/MessageForm.jsx';
import MessageList from '../components/MessageList.jsx';

export default function MessageBoard() {
  // All messages from GET /messages
  const [messages, setMessages] = useState([]);
  // User-facing error string
  const [error, setError] = useState('');
  // True while fetching from API
  const [isLoading, setIsLoading] = useState(true);
  // True while POST is in flight
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Filter: '' = all, or 'hour' | 'day' | 'week'
  const [sinceFilter, setSinceFilter] = useState('');

  // Load messages when page loads or filter changes
  useEffect(() => {
    async function loadMessages() {
      setIsLoading(true);
      setError('');
      try {
        // Build URL with optional ?since= query param
        const url = sinceFilter
          ? `${API_URL}/messages?since=${sinceFilter}`
          : `${API_URL}/messages`;
        const response = await axios.get(url);
        setMessages(response.data);
      } catch (err) {
        console.error(err);
        setError('Could not load messages. Is the backend running? (npm start in backend/, port 5001)');
      } finally {
        setIsLoading(false);
      }
    }

    loadMessages();
  }, [sinceFilter]);

  // POST /messages — called from MessageForm
  async function handleCreate({ username, text }) {
    setIsSubmitting(true);
    setError('');
    try {
      const response = await axios.post(`${API_URL}/messages`, { username, text });
      // Add new message to the top of the list
      setMessages((current) => [response.data, ...current]);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Could not post message.');
    } finally {
      setIsSubmitting(false);
    }
  }

  // PUT /messages/:id — called from MessageCard
  async function handleUpdate(id, data) {
    setError('');
    try {
      const response = await axios.put(`${API_URL}/messages/${id}`, data);
      setMessages((current) =>
        current.map((msg) => (msg.id === id ? response.data : msg))
      );
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Could not update message.');
    }
  }

  // DELETE /messages/:id — called from MessageCard
  async function handleDelete(id) {
    setError('');
    try {
      await axios.delete(`${API_URL}/messages/${id}`);
      setMessages((current) => current.filter((msg) => msg.id !== id));
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Could not delete message.');
    }
  }

  return (
    <div className="message-board">
      <header className="message-board-header">
        <h1>Message Board</h1>
        <p>Post a username and message. Data is saved in Firestore.</p>
      </header>

      <MessageForm onSubmit={handleCreate} isSubmitting={isSubmitting} />

      <section className="message-filters">
        <label>
          Show messages from:
          <select
            value={sinceFilter}
            onChange={(e) => setSinceFilter(e.target.value)}
          >
            <option value="">All time</option>
            <option value="hour">Last hour</option>
            <option value="day">Last day</option>
            <option value="week">Last week</option>
          </select>
        </label>
      </section>

      {isLoading && <p className="status-message">Loading messages...</p>}
      {error && <p className="status-message error-message">{error}</p>}
      {!isLoading && (
        <MessageList
          messages={messages}
          onUpdate={handleUpdate}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}
