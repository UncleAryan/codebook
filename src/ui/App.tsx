import './App.css';

function App() {
    return (
        <div className="app">
            <aside className="sidebar">
                <button className="new-note">New Note</button>

                <ul className="note-list">
                    <li className="note-item selected">
                        <button className="note-title">Introduction to C++</button>
                        <button className="note-delete" aria-label="Introduction to C++">Delete</button>
                    </li>

                    <li className="note-item">
                        <button className="note-title">For Loops</button>
                        <button className="note-delete" aria-label="For Loops">Delete</button>
                    </li>

                    <li className="note-item">
                        <button className="note-title">Pointers</button>
                        <button className="note-delete" aria-label="Pointers">Delete</button>
                    </li>
                </ul>
            </aside>

            <main className="editor-pane">
                <div className="note-editor">
                    <div className="editor-header">
                        <input type="title-input" placeholder="Title" />
                        <span className="save-status">Saved</span>
                    </div>

                    <textarea className="content-input" placeholder="Write notes here..." />
                </div>
            </main>
        </div>
    );
}

export default App;