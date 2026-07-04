import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'portfolio.db')

def get_db_connection():
    """Establish a connection to the SQLite database with dict-like row factory."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    """Initialize the SQLite database and create the contacts table if it doesn't exist."""
    conn = get_db_connection()
    try:
        with conn:
            conn.execute('''
                CREATE TABLE IF NOT EXISTS contacts (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT NOT NULL,
                    email TEXT NOT NULL,
                    message TEXT NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            ''')
        print("Database initialized successfully.")
    except Exception as e:
        print(f"Error initializing database: {e}")
    finally:
        conn.close()

def add_contact_message(name, email, message):
    """Insert a new contact message into the database. Returns True if successful, False otherwise."""
    if not name or not email or not message:
        return False
    
    conn = get_db_connection()
    try:
        with conn:
            conn.execute(
                'INSERT INTO contacts (name, email, message) VALUES (?, ?, ?)',
                (name.strip(), email.strip(), message.strip())
            )
        return True
    except Exception as e:
        print(f"Error saving message to database: {e}")
        return False
    finally:
        conn.close()

def get_all_contact_messages():
    """Retrieve all contact messages sorted by creation date (newest first)."""
    conn = get_db_connection()
    try:
        cursor = conn.cursor()
        cursor.execute('SELECT id, name, email, message, created_at FROM contacts ORDER BY created_at DESC')
        rows = cursor.fetchall()
        # Convert sqlite3.Row objects to list of dictionaries
        messages = [dict(row) for row in rows]
        return messages
    except Exception as e:
        print(f"Error fetching messages: {e}")
        return []
    finally:
        conn.close()

def delete_contact_message(message_id):
    """Delete a contact message by its ID. Returns True if a row was deleted, False otherwise."""
    conn = get_db_connection()
    try:
        with conn:
            cursor = conn.execute('DELETE FROM contacts WHERE id = ?', (message_id,))
            return cursor.rowcount > 0
    except Exception as e:
        print(f"Error deleting message {message_id}: {e}")
        return False
    finally:
        conn.close()

if __name__ == '__main__':
    # Initialize DB when run directly
    init_db()
