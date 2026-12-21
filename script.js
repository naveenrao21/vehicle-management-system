
document.addEventListener("DOMContentLoaded", function () {

    loadEmployees();

    document.getElementById("vehicleForm").addEventListener("submit", startTrip);

});


// LOAD EMPLOYEE NAMES

async function loadEmployees() {

    const dropdown = document.getElementById("employee_name");

    dropdown.innerHTML = '<option value="">Loading employees...</option>';

    try {

        const response = await fetch(
            `${SUPABASE_URL}/rest/v1/employee?select=name&order=name.asc`,
            {
                method: "GET",
                headers: SUPABASE_HEADERS
            }
        );

        if (!response.ok) {
            throw new Error(await response.text());
        }

        const employees = await response.json();

        dropdown.innerHTML = '<option value="">Select Employee</option>';

        if (employees.length === 0) {
            dropdown.innerHTML = '<option value="">No employees found</option>';
            return;
        }

        employees.forEach(employee => {

            const option = document.createElement("option");

            option.value = employee.name;
            option.textContent = employee.name;

            dropdown.appendChild(option);

        });

    } catch (error) {

        console.error("Employee loading error:", error);

        dropdown.innerHTML = '<option value="">Failed to load employees</option>';

        alert("Unable to load employees: " + error.message);

    }

}


// START TRIP

async function startTrip(event) {

    event.preventDefault();

    const submitButton = document.getElementById("submitButton");

    submitButton.disabled = true;
    submitButton.textContent = "Starting Trip...";

    const currentDateTime = new Date().toISOString();

    const vehicleData = {

        vehicle_no: document.getElementById("vehicle_no").value.trim(),

        driver_name: document.getElementById("driver_name").value.trim(),

        employee_name: document.getElementById("employee_name").value,

        start_date: currentDateTime,

        end_date: null

    };

    try {

        const response = await fetch(TABLE_URL, {

            method: "POST",

            headers: SUPABASE_HEADERS,

            body: JSON.stringify(vehicleData)

        });

        if (!response.ok) {
            throw new Error(await response.text());
        }

        alert("Trip started successfully!");

        document.getElementById("vehicleForm").reset();

        loadEmployees();

    } catch (error) {

        console.error("Trip Error:", error);

        alert("Failed to start trip: " + error.message);

    } finally {

        submitButton.disabled = false;
        submitButton.textContent = "Start Trip";

    }

}
