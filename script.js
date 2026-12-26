
/* ==========================================
   1. DEFAULT HABITS
========================================== */

const defaultHabits = [
    {
        id: 1,
        name: "Drink Water",
        emoji: "💧",
        completedDates: []
    },
    {
        id: 2,
        name: "Read Books",
        emoji: "📚",
        completedDates: []
    },
    {
        id: 3,
        name: "Exercise",
        emoji: "🏃",
        completedDates: []
    },
    {
        id: 4,
        name: "Meditation",
        emoji: "🧘",
        completedDates: []
    },
    {
        id: 5,
        name: "Journaling",
        emoji: "✍️",
        completedDates: []
    }
];


/* ==========================================
   2. VARIABLES
========================================== */

const STORAGE_KEY = "habitlyHabits";

let habits = [];
let selectedEmoji = "🌱";
let recentlyDeletedHabit = null;


/* ==========================================
   3. TODAY'S DATE
========================================== */

function getTodayDate() {

    // Local date, without converting to UTC
    return new Date().toLocaleDateString("en-CA");

}

const today = new Date();

document.getElementById("current-date").textContent =
    today.toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });


/* ==========================================
   4. LOAD HABITS FROM LOCAL STORAGE
========================================== */

function loadHabits() {

    try {

        const savedHabits = localStorage.getItem(STORAGE_KEY);

        if (savedHabits === null) {

            return defaultHabits.map(habit => ({
                ...habit,
                completedDates: [...habit.completedDates]
            }));

        }

        const parsedHabits = JSON.parse(savedHabits);

        const validData =
            Array.isArray(parsedHabits) &&
            parsedHabits.every(habit =>
                habit &&
                Number.isSafeInteger(habit.id) &&
                typeof habit.name === "string" &&
                habit.name.trim() !== "" &&
                typeof habit.emoji === "string" &&
                Array.isArray(habit.completedDates) &&
                habit.completedDates.every(date =>
                    typeof date === "string" &&
                    /^\d{4}-\d{2}-\d{2}$/.test(date)
                )
            ) &&
            new Set(parsedHabits.map(habit => habit.id)).size === parsedHabits.length;

        if (!validData) {
            throw new Error("Invalid saved habit data");
        }

        return parsedHabits;

    } catch (error) {

        console.error("Error loading habits:", error);

        return defaultHabits.map(habit => ({
            ...habit,
            completedDates: [...habit.completedDates]
        }));

    }

}

habits = loadHabits();


/* ==========================================
   5. SAVE HABITS TO LOCAL STORAGE
========================================== */

function saveHabits() {

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(habits)
        );

        return true;

    } catch (error) {

        console.error("Error saving habits:", error);

        showMessage("Could not save your habits. Check browser storage.");

        return false;

    }

}


/* ==========================================
   6. ESCAPE HTML
========================================== */

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);

}


/* ==========================================
   7. CREATE ONE HABIT CARD
========================================== */

function createHabitCard(habit) {

    const isCompleted =
        habit.completedDates.includes(getTodayDate());

    return `

        <div class="habit-card ${isCompleted ? "completed" : ""}">

            <h3>
                ${escapeHTML(habit.name)}
                ${escapeHTML(habit.emoji)}
            </h3>

            <button
                class="complete-btn ${isCompleted ? "done" : ""}"
                data-id="${habit.id}"
                type="button"
            >
                ${isCompleted ? "✓ Completed" : "Complete"}
            </button>

            <button
                class="delete-btn"
                data-id="${habit.id}"
                type="button"
            >
                Delete
            </button>

        </div>

    `;

}


/* ==========================================
   8. RENDER ALL HABITS
========================================== */

function renderHabits() {

    const habitList =
        document.getElementById("habit-list");

    if (habits.length === 0) {

        habitList.innerHTML = `

            <div class="empty-message">

                <h3>No habits yet! 🌱</h3>

                <p>
                    Add your first habit and start
                    building a better routine.
                </p>

            </div>

        `;

    } else {

        habitList.innerHTML = habits
            .map(createHabitCard)
            .join("");

    }

    updateProgress();

}


/* ==========================================
   9. UPDATE DONE TODAY
========================================== */

function updateProgress() {

    const today = getTodayDate();

    const completedCount = habits.filter(habit =>
        habit.completedDates.includes(today)
    ).length;

    document.getElementById("done-count").textContent =
        `${completedCount}/${habits.length}`;

}


/* ==========================================
   10. SHOW MESSAGES
========================================== */

function showMessage(message) {

    document.getElementById("form-message").textContent =
        message;

}


/* ==========================================
   11. EMOJI SELECTION
========================================== */

const emojiButtons =
    document.querySelectorAll(".emoji-btn");

emojiButtons.forEach(button => {

    button.setAttribute(
        "aria-pressed",
        button.dataset.emoji === selectedEmoji ? "true" : "false"
    );

    button.addEventListener("click", function () {

        selectedEmoji = this.dataset.emoji;

        emojiButtons.forEach(btn => {

            btn.classList.remove("selected");
            btn.setAttribute("aria-pressed", "false");

        });

        this.classList.add("selected");
        this.setAttribute("aria-pressed", "true");

    });

});


/* ==========================================
   12. ADD NEW HABIT
========================================== */

document
    .getElementById("habit-form")
    .addEventListener("submit", function(event) {

        event.preventDefault();

        const input =
            document.getElementById("habit-input");

        const habitName = input.value.trim();

        if (habitName === "") {

            showMessage("Please enter a habit name!");

            return;

        }

        const duplicate = habits.some(habit =>
            habit.name.toLowerCase() === habitName.toLowerCase()
        );

        if (duplicate) {

            showMessage("This habit already exists!");

            return;

        }

        const newHabit = {

            id: Date.now(),

            name: habitName,

            emoji: selectedEmoji,

            completedDates: []

        };

        habits.push(newHabit);

        saveHabits();

        renderHabits();

        input.value = "";

        showMessage("Habit added successfully! 🎉");

    });


/* ==========================================
   13. COMPLETE OR UNDO COMPLETION
========================================== */

document
    .getElementById("habit-list")
    .addEventListener("click", function(event) {

        const button =
            event.target.closest(".complete-btn");

        if (!button) return;

        const habitId = Number(button.dataset.id);

        const habit = habits.find(item =>
            item.id === habitId
        );

        if (!habit) return;

        const today = getTodayDate();

        if (habit.completedDates.includes(today)) {

            // Remove today's completion

            habit.completedDates =
                habit.completedDates.filter(date =>
                    date !== today
                );

        } else {

            // Mark today's completion

            habit.completedDates.push(today);

        }

        saveHabits();

        renderHabits();

    });


/* ==========================================
   14. DELETE HABIT
========================================== */

document
    .getElementById("habit-list")
    .addEventListener("click", function(event) {

        const button =
            event.target.closest(".delete-btn");

        if (!button) return;

        const habitId = Number(button.dataset.id);

        const index = habits.findIndex(item =>
            item.id === habitId
        );

        if (index === -1) return;

        const habit = habits[index];

        const confirmed = confirm(
            `Are you sure you want to delete "${habit.name}"?`
        );

        if (!confirmed) return;

        // Remember the deleted habit and its position

        recentlyDeletedHabit = {
            habit: habit,
            index: index
        };

        // Remove habit from array

        habits.splice(index, 1);

        saveHabits();

        renderHabits();

        // Show Undo button

        document.getElementById("undo-btn").hidden = false;

        showMessage(
            "Habit deleted! Click Undo if you want it back."
        );

    });


/* ==========================================
   15. UNDO DELETE
========================================== */

document
    .getElementById("undo-btn")
    .addEventListener("click", function() {

        if (!recentlyDeletedHabit) return;

        const habit = recentlyDeletedHabit.habit;

        const index = recentlyDeletedHabit.index;

        // Restore habit to its original position

        habits.splice(index, 0, habit);

        // Clear deleted habit information

        recentlyDeletedHabit = null;

        // Save and render again

        saveHabits();

        renderHabits();

        // Hide Undo button

        this.hidden = true;

        showMessage(
            "Your habit has been restored successfully! 🌱"
        );

    });


/* ==========================================
   16. DAILY QUOTE FALLBACK
========================================== */

const fallbackQuotes = [

    {
        quote: "Small steps every day lead to big results.",
        author: "Habitly"
    },

    {
        quote: "Success is the sum of small efforts repeated daily.",
        author: "Robert Collier"
    },

    {
        quote: "Great things are done by a series of small things brought together.",
        author: "Vincent van Gogh"
    }

];


/* ==========================================
   17. FETCH DAILY QUOTE FROM API
========================================== */

async function getDailyQuote() {

    const quoteText =
        document.getElementById("quote-text");

    const quoteAuthor =
        document.getElementById("quote-author");

    quoteText.textContent = "Loading...";

    quoteAuthor.textContent = "";

    try {

        const response = await fetch(
            "https://dummyjson.com/quotes/random"
        );

        if (!response.ok) {

            throw new Error("Quote API request failed");

        }

        const data = await response.json();

        if (
            typeof data.quote !== "string" ||
            typeof data.author !== "string"
        ) {

            throw new Error("Invalid quote data");

        }

        quoteText.textContent =
            `"${data.quote}"`;

        quoteAuthor.textContent =
            `— ${data.author}`;

    } catch (error) {

        console.error("Quote error:", error);

        // Select a random fallback quote

        const randomIndex = Math.floor(
            Math.random() * fallbackQuotes.length
        );

        const quote = fallbackQuotes[randomIndex];

        quoteText.textContent =
            `"${quote.quote}"`;

        quoteAuthor.textContent =
            `— ${quote.author}`;

    }

}


/* ==========================================
   18. START HABITLY
========================================== */

renderHabits();

getDailyQuote();
