import { useEffect, useState } from "react";

function App() {
  const [employees, setEmployees] = useState([]);

  const [formData, setFormData] = useState({
    name: "",
    department: "",
    salary: "",
  });

  // tracks which employee is currently being edited (null = add mode)
  const [editingId, setEditingId] = useState(null);

  const API_URL = "https://ems-fullstack-backend-l0zv.onrender.com/employees";

  // FETCH EMPLOYEES

  const getEmployees = async () => {
    const response = await fetch(API_URL);
    const data = await response.json();
    setEmployees(data);
  };

  useEffect(() => {
    getEmployees();
  }, []);

  // HANDLE INPUT

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // ADD OR UPDATE EMPLOYEE (form submit)

  const handleFormSubmit = async (e) => {
    e.preventDefault();

    if (editingId) {
      // UPDATE EXISTING EMPLOYEE
      await fetch(`${API_URL}/${editingId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });
    } else {
      // ADD NEW EMPLOYEE
      await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });
    }

    setFormData({
      name: "",
      department: "",
      salary: "",
    });
    setEditingId(null);

    getEmployees();
  };

  // START EDIT — fills the form with the clicked employee's data

  const startEdit = (employee) => {
    setEditingId(employee._id);
    setFormData({
      name: employee.name,
      department: employee.department,
      salary: employee.salary,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // CANCEL EDIT

  const cancelEdit = () => {
    setEditingId(null);
    setFormData({
      name: "",
      department: "",
      salary: "",
    });
  };

  // DELETE EMPLOYEE

  const deleteEmployee = async (id) => {
    const confirmed = window.confirm("Delete this employee? This can't be undone.");
    if (!confirmed) return;

    await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
    });

    getEmployees();
  };

  return (
    <div className="container">
      <h1>Employee Management System</h1>
      <p className="subtitle">Manage your team, all in one place</p>

      <form
        onSubmit={handleFormSubmit}
        className={`form ${editingId ? "editing" : ""}`}
      >
        <input
          type="text"
          name="name"
          placeholder="Employee Name"
          value={formData.name}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="department"
          placeholder="Department"
          value={formData.department}
          onChange={handleChange}
          required
        />

        <input
          type="number"
          name="salary"
          placeholder="Salary"
          value={formData.salary}
          onChange={handleChange}
          min="0"
          required
        />

        <button type="submit">
          {editingId ? "Update Employee" : "Add Employee"}
        </button>

        {editingId && (
          <button type="button" className="cancel-btn" onClick={cancelEdit}>
            Cancel
          </button>
        )}
      </form>

      {employees.length === 0 ? (
        <p className="empty-state">No employees yet. Add your first one above.</p>
      ) : (
        <div className="employee-grid">
          {employees.map((employee) => (
            <div key={employee._id} className="card">
              <div className="card-top">
                <div className="avatar">
                  {employee.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3>{employee.name}</h3>
                  <span className="badge">{employee.department}</span>
                </div>
              </div>

              <p className="salary">
                ₹{Number(employee.salary).toLocaleString("en-IN")}
              </p>

              <div className="card-actions">
                <button className="edit-btn" onClick={() => startEdit(employee)}>
                  Edit
                </button>
                <button
                  className="delete-btn"
                  onClick={() => deleteEmployee(employee._id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;