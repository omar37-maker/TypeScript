// ============================================================
// Simple Notes Management System – TypeScript OOP Assignment
// ============================================================

// ─────────────────────────────────────────────
// 7. Generic Storage Class
// ─────────────────────────────────────────────
class GenericStorage<T> {
  private items: T[] = [];

  addItem(item: T): void {
    this.items.push(item);
    console.log(`Item added to storage.`);
  }

  removeItem(item: T): void {
    const index = this.items.indexOf(item);
    if (index !== -1) {
      this.items.splice(index, 1);
      console.log(`Item removed from storage.`);
    } else {
      console.log(`Item not found in storage.`);
    }
  }

  getAllItems(): T[] {
    return [...this.items];
  }
}

// ─────────────────────────────────────────────
// 1. Base Class – User
// ─────────────────────────────────────────────
class User {
  public id: number;
  public name: string;
  public email: string;
  private password: string; // private – never exposed
  protected phone: string; // protected – accessible by subclasses
  private _age: number;

  // Association: a User can be the author of many Notes (Part 6)
  public authoredNotes: Note[] = [];

  // Aggregation: a User can own multiple Notebooks (Part 5)
  public notebooks: NoteBook[] = [];

  constructor(
    id: number,
    name: string,
    email: string,
    password: string,
    phone: string,
    age: number,
  ) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.password = password;
    this.phone = phone;
    this._age = this.validateAge(age);
  }

  // Age must be between 18 and 60
  private validateAge(age: number): number {
    if (age < 18 || age > 60) {
      throw new RangeError(`Age must be between 18 and 60. Received: ${age}`);
    }
    return age;
  }

  get age(): number {
    return this._age;
  }

  set age(value: number) {
    this._age = this.validateAge(value);
  }

  displayInfo(): void {
    console.log(
      `──────────────────────────────\n` +
        `User Info\n` +
        `  ID    : ${this.id}\n` +
        `  Name  : ${this.name}\n` +
        `  Email : ${this.email}\n` +
        `  Phone : ${this.phone}\n` +
        `  Age   : ${this._age}\n` +
        `──────────────────────────────`,
    );
  }

  // Aggregation helper – attach a notebook to this user
  addNotebook(notebook: NoteBook): void {
    this.notebooks.push(notebook);
  }

  removeNotebook(notebook: NoteBook): void {
    this.notebooks = this.notebooks.filter((nb) => nb !== notebook);
  }
}

// ─────────────────────────────────────────────
// 2. Inheritance – Admin extends User
// ─────────────────────────────────────────────
class Admin extends User {
  public adminLevel: number;

  constructor(
    id: number,
    name: string,
    email: string,
    password: string,
    phone: string,
    age: number,
    adminLevel: number,
  ) {
    super(id, name, email, password, phone, age);
    this.adminLevel = adminLevel;
  }

  // Admin-specific method: manage (view / delete) any note
  manageNote(note: Note, action: "view" | "delete"): void {
    if (action === "view") {
      console.log(`[Admin ${this.name}] Viewing note: "${note.title}"`);
      console.log(note.preview());
    } else if (action === "delete") {
      console.log(
        `[Admin ${this.name}] Deleted note: "${note.title}" (ID: ${note.id})`,
      );
    }
  }

  // Override displayInfo to also show admin level
  displayInfo(): void {
    super.displayInfo();
    console.log(`  Role  : Admin (Level ${this.adminLevel})`);
  }
}

// ─────────────────────────────────────────────
// 3. Class – Note
// ─────────────────────────────────────────────
class Note {
  public id: number;
  public title: string;
  public content: string;
  public userId: User; // Association – reference to the author User

  constructor(id: number, title: string, content: string, author: User) {
    this.id = id;
    this.title = title;
    this.content = content;
    this.userId = author;

    // Register this note on the author (Association)
    author.authoredNotes.push(this);
  }

  // Returns first 100 characters of content as a preview
  preview(): string {
    const snippet =
      this.content.length > 100
        ? this.content.substring(0, 100) + "…"
        : this.content;
    return `[Preview] "${this.title}": ${snippet}`;
  }
}

// ─────────────────────────────────────────────
// 4. Composition – NoteBook owns Notes
// ─────────────────────────────────────────────
class NoteBook {
  public id: number;
  public title: string;
  private notes: Note[] = []; // NoteBook exclusively owns its notes (Composition)

  constructor(id: number, title: string) {
    this.id = id;
    this.title = title;
  }

  addNote(note: Note): void {
    this.notes.push(note);
    console.log(`Note "${note.title}" added to notebook "${this.title}".`);
  }

  removeNote(noteId: number): void {
    const before = this.notes.length;
    this.notes = this.notes.filter((n) => n.id !== noteId);
    if (this.notes.length < before) {
      console.log(`Note ID ${noteId} removed from notebook "${this.title}".`);
    } else {
      console.log(`Note ID ${noteId} not found in notebook "${this.title}".`);
    }
  }

  getNotes(): Note[] {
    return [...this.notes];
  }

  displayNotes(): void {
    console.log(`\nNoteBook: "${this.title}" (${this.notes.length} note(s))`);
    this.notes.forEach((n) => console.log("  •", n.preview()));
  }
}

// ─────────────────────────────────────────────
// Demo / Usage
// ─────────────────────────────────────────────
console.log("=== Notes Management System Demo ===\n");

// Create users
const alice = new User(
  1,
  "Alice",
  "alice@email.com",
  "pass123",
  "010-1111",
  28,
);
const bob = new Admin(
  2,
  "Bob",
  "bob@email.com",
  "adminpass",
  "010-2222",
  35,
  1,
);

alice.displayInfo();
bob.displayInfo();

// Create notes (Association: note references its author)
const note1 = new Note(
  101,
  "Meeting Minutes",
  "Discussed Q3 roadmap and assigned tasks to each team member.",
  alice,
);
const note2 = new Note(
  102,
  "Ideas",
  "Brainstorming session notes about the new product features.",
  alice,
);
const note3 = new Note(
  103,
  "Bug Report",
  "Critical bug found in the payment module – needs immediate fix.",
  bob,
);

console.log("\n--- Note Previews ---");
console.log(note1.preview());
console.log(note2.preview());

// Create notebooks (Composition: notebook owns notes)
const workBook = new NoteBook(1, "Work");
const personalNB = new NoteBook(2, "Personal");

workBook.addNote(note1);
workBook.addNote(note3);
personalNB.addNote(note2);

workBook.displayNotes();
personalNB.displayNotes();

// Aggregation: user owns notebooks (notebooks exist independently)
alice.addNotebook(workBook);
alice.addNotebook(personalNB);
bob.addNotebook(workBook);

console.log(`\nAlice owns ${alice.notebooks.length} notebook(s).`);
console.log(`Bob owns   ${bob.notebooks.length} notebook(s).`);

// Admin manages a note
console.log("\n--- Admin Actions ---");
(bob as Admin).manageNote(note1, "view");
(bob as Admin).manageNote(note2, "delete");

// Generic Storage
console.log("\n--- Generic Storage ---");
const noteStorage = new GenericStorage<Note>();
noteStorage.addItem(note1);
noteStorage.addItem(note2);
noteStorage.addItem(note3);
console.log(`Storage has ${noteStorage.getAllItems().length} note(s).`);
noteStorage.removeItem(note2);
console.log(
  `Storage has ${noteStorage.getAllItems().length} note(s) after removal.`,
);

const userStorage = new GenericStorage<User>();
userStorage.addItem(alice);
userStorage.addItem(bob);
console.log(
  `User storage: ${userStorage
    .getAllItems()
    .map((u) => u.name)
    .join(", ")}`,
);
