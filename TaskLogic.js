export default {
  tasks: [
    {
      id: 1,
      title: "Read chapter 3",
      priority: "Medium",
      dueDate: "2026-12-05",
      status: "Open"
    },
    {
      id: 2,
      title: "Complete biology assignment",
      priority: "High",
      dueDate: "2026-12-08",
      status: "Open"
    },
    {
      id: 3,
      title: "Review lecture notes",
      priority: "Low",
      dueDate: "2026-12-10",
      status: "Open"
    }
  ],
  statusMessage: "",
  statusType: "",

  normalizeTitle(title) {
    return String(title ?? "")
      .normalize("NFC")
      .trim()
      .toLowerCase();
  },

  isValidCalendarDate(dateStr) {
    if (typeof dateStr !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      return false;
    }

    const [year, month, day] = dateStr.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));

    return (
      Number.isFinite(date.getTime()) &&
      date.getUTCFullYear() === year &&
      date.getUTCMonth() === month - 1 &&
      date.getUTCDate() === day
    );
  },

  validateInput(input) {
    const errors = [];
    const allowedPriorities = ["Low", "Medium", "High"];

    if (!input || typeof input !== "object") {
      return { valid: false, errors: ["Invalid task input."] };
    }

    const trimmedTitle =
      typeof input.title === "string" ? input.title.trim() : "";

    if (!trimmedTitle) {
      errors.push("Task title cannot be empty.");
    } else if (trimmedTitle.length > 80) {
      errors.push("Task title cannot exceed 80 characters.");
    }

    if (!allowedPriorities.includes(input.priority)) {
      errors.push("Please select a valid priority: Low, Medium or High.");
    }

    if (!this.isValidCalendarDate(input.dueDate)) {
      errors.push("Please enter a valid calendar date (YYYY-MM-DD).");
    }

    return {
      valid: errors.length === 0,
      errors
    };
  },

  async handleAddTask(rawInput) {
    const input = rawInput || {
      title: TitleInput?.text ?? "",
      priority: PrioritySelect?.selectedOptionValue ?? "",
      dueDate: DateInput?.formattedDate ?? DateInput?.selectedDate ?? ""
    };

    const validation = this.validateInput(input);
    if (!validation.valid) {
      this.statusMessage = validation.errors.join(" ");
      this.statusType = "error";
      return { success: false, message: this.statusMessage };
    }

    const normalizedNewTitle = this.normalizeTitle(input.title);
    const isDuplicate = this.tasks.some(
      (task) =>
        task.status === "Open" &&
        this.normalizeTitle(task.title) === normalizedNewTitle &&
        task.dueDate === input.dueDate
    );

    if (isDuplicate) {
      this.statusMessage =
        "A task with the same title and due date already exists.";
      this.statusType = "error";
      return { success: false, message: this.statusMessage };
    }

    const newTask = {
      id: Date.now() + Math.floor(Math.random() * 1000),
      title: input.title.trim(),
      priority: input.priority,
      dueDate: input.dueDate,
      status: "Open"
    };

    this.tasks = [...this.tasks, newTask];
    this.statusMessage = "Task added successfully!";
    this.statusType = "success";

    if (typeof TitleInput?.setValue === "function") {
      await TitleInput.setValue("");
    }

    return { success: true, task: newTask };
  }
};
