// useState for toggling edit mode on this card
import { useState } from 'react';

export default function MessageCard({ message, onUpdate, onDelete }) {
  // false = show message, true = show edit form
  const [isEditing, setIsEditing] = useState(false);
  // Editable copies of username and text while editing
  const [username, setUsername] = useState(message.username);
  const [text, setText] = useState(message.text);

  // Save edits via parent (axios PUT)
  async function handleSave(event) {
    event.preventDefault();
    if (!username.trim() || !text.trim()) return;
    await onUpdate(message.id, { username: username.trim(), text: text.trim() });
    setIsEditing(false);
  }

  // Cancel edit and restore original values
  function handleCancel() {
    setUsername(message.username);
    setText(message.text);
    setIsEditing(false);
  }

  if (isEditing) {
    return (
      <article className="message-card editing">
        <form onSubmit={handleSave}>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={3}
          />
          <div className="message-actions">
            <button type="submit">Save</button>
            <button type="button" onClick={handleCancel}>
              Cancel
            </button>
          </div>
        </form>
      </article>
    );
  }

  return (
    <article className="message-card">
      <p className="message-username">{message.username}</p>
      <p className="message-text">{message.text}</p>
      <div className="message-actions">
        <button type="button" onClick={() => setIsEditing(true)}>
          Edit
        </button>
        <button type="button" onClick={() => onDelete(message.id)}>
          Delete
        </button>
      </div>
    </article>
  );
}
