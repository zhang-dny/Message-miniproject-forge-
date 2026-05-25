// useState holds form input values in React
import { useState } from 'react';

// onSubmit is a function the parent passes in to handle creating a message
export default function MessageForm({ onSubmit, isSubmitting }) {
  // Local state for the username input
  const [username, setUsername] = useState('');
  // Local state for the message text input
  const [text, setText] = useState('');

  // Called when the user clicks Post Message
  async function handleSubmit(event) {
    // Prevent full page reload on form submit
    event.preventDefault();
    // Don't submit empty fields
    if (!username.trim() || !text.trim()) return;
    // Call parent's handler (axios POST lives in MessageBoard)
    await onSubmit({ username: username.trim(), text: text.trim() });
    // Clear the form after a successful post
    setUsername('');
    setText('');
  }

  return (
    <form className="message-form" onSubmit={handleSubmit}>
      <h2>Post a message</h2>
      <label>
        Username
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Your name"
          disabled={isSubmitting}
        />
      </label>
      <label>
        Message
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="What's on your mind?"
          rows={3}
          disabled={isSubmitting}
        />
      </label>
      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Posting...' : 'Post Message'}
      </button>
    </form>
  );
}
