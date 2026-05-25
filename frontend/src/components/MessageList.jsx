// MessageCard renders one message; this component renders the list
import MessageCard from './MessageCard.jsx';

export default function MessageList({ messages, onUpdate, onDelete }) {
  // No messages yet after loading finished
  if (messages.length === 0) {
    return <p className="status-message">No messages yet. Be the first to post!</p>;
  }

  return (
    <div className="message-list">
      {messages.map((message) => (
        <MessageCard
          key={message.id}
          message={message}
          onUpdate={onUpdate}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
