
document.addEventListener("DOMContentLoaded", function () {

    loadEmployees();

    document.getElementById("vehicleForm").addEventListener("submit", startTrip);

});


// LOAD EMPLOYEES FROM SUPABASE

async function loadEmployees() {

    const dropdown = document.getElementById("employee_name");

    try {

        const response = await fetch(
            `${SUPABASE_URL}/rest/v1/employee?select=name&order=name.asc`,
            {
                headers: SUPABASE_HEADERS
            }
        );

        if (!response.ok) {
            throw new Error(await response.text());
        }

        const employees = await response.json();

        dropdown.innerHTML = '<option value="">Select Employee</option>';

        employees.forEach(employee => {

            const option = document.createElement("option");

            option.value = employee.name;
            option.textContent = employee.name;

            dropdown.appendChild(option);

        });

    } catch (error) {

        console.error("Employee loading error:", error);

        dropdown.innerHTML = '<option value="">Failed to load employees</option>';

    }

}


// START TRIP

async function startTrip(event) {

    event.preventDefault();

    const submitButton = document.getElementById("submitButton");

    submitButton.disabled = true;
    submitButton.textContent = "Starting Trip...";

    const vehicleData = {

        vehicle_no: document.getElementById("vehicle_no").value.trim(),

        driver_name: document.getElementById("driver_name").value.trim(),

        employee_name: document.getElementById("employee_name").value,

        start_date: new Date().toISOString(),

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
