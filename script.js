const employeeDropdown = document.getElementById("employee_name");

const vehicleForm = document.getElementById("vehicleForm");

const startButton = document.getElementById("startButton");
const endButton = document.getElementById("endButton");

const startDate = document.getElementById("start_date");
const endDate = document.getElementById("end_date");

const message = document.getElementById("message");

let activeTripId = localStorage.getItem("activeTripId");


// LOAD EMPLOYEES
async function loadEmployees() {

    employeeDropdown.innerHTML =
        '<option value="">Loading employees...</option>';

    try {

        const response = await fetch(
            `${EMPLOYEE_URL}?select=name&order=name.asc`,
            {
                method: "GET",
                headers: SUPABASE_HEADERS
            }
        );

        if (!response.ok) {
            throw new Error(await response.text());
        }

        const employees = await response.json();

        employeeDropdown.innerHTML =
            '<option value="">Select Employee</option>';

        employees.forEach(employee => {

            const option = document.createElement("option");

            option.value = employee.name;
            option.textContent = employee.name;

            employeeDropdown.appendChild(option);

        });

        if (employees.length === 0) {
            employeeDropdown.innerHTML =
                '<option value="">No employees found</option>';
        }

    } catch (error) {

        console.error("Employee loading error:", error);

        employeeDropdown.innerHTML =
            '<option value="">Unable to load employees</option>';

        message.textContent = "Employee loading failed: " + error.message;
    }
}


// START TRIP
vehicleForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    if (activeTripId) {
        alert("A trip is already active. Please end that trip first.");
        return;
    }

    startButton.disabled = true;
    startButton.textContent = "Starting Trip...";

    const tripData = {

        vehicle_no: document.getElementById("vehicle_no").value.trim(),

        driver_name: document.getElementById("driver_name").value.trim(),

        employee_name: employeeDropdown.value,

        start_date: new Date(startDate.value).toISOString(),

        end_date: null
    };

    try {

        const response = await fetch(TRIP_URL, {

            method: "POST",

            headers: {
                ...SUPABASE_HEADERS,
                "Prefer": "return=representation"
            },

            body: JSON.stringify(tripData)

        });

        if (!response.ok) {
            throw new Error(await response.text());
        }

        const result = await response.json();

        activeTripId = result[0].id;

        localStorage.setItem("activeTripId", activeTripId);

        alert("Trip started successfully!");

        startButton.disabled = true;

        endButton.disabled = false;

        endDate.disabled = false;

        endDate.required = true;

    } catch (error) {

        console.error("Start trip error:", error);

        alert("Unable to start trip: " + error.message);

        startButton.disabled = false;

    } finally {

        startButton.textContent = "Start Trip";

    }

});


// END TRIP
endButton.addEventListener("click", async function() {

    if (!activeTripId) {
        alert("No active trip found.");
        return;
    }

    if (!endDate.value) {
        alert("Please select End Date & Time.");
        return;
    }

    endButton.disabled = true;
    endButton.textContent = "Ending Trip...";

    try {

        const response = await fetch(
            `${TRIP_URL}?id=eq.${activeTripId}`,
            {

                method: "PATCH",

                headers: {
                    ...SUPABASE_HEADERS,
                    "Prefer": "return=minimal"
                },

                body: JSON.stringify({

                    end_date: new Date(endDate.value).toISOString()

                })

            }
        );

        if (!response.ok) {
            throw new Error(await response.text());
        }

        alert("Trip ended successfully!");

        localStorage.removeItem("activeTripId");

        activeTripId = null;

        vehicleForm.reset();

        startButton.disabled = false;
        endButton.disabled = true;

        endDate.disabled = true;
        endDate.required = false;

        message.textContent = "";

    } catch (error) {

        console.error("End trip error:", error);

        alert("Unable to end trip: " + error.message);

        endButton.disabled = false;

    } finally {

        endButton.textContent = "End Trip";

    }

});


// INITIALIZE
document.addEventListener("DOMContentLoaded", function() {

    loadEmployees();

    if (activeTripId) {

        startButton.disabled = true;

        endButton.disabled = false;

        endDate.disabled = false;
        endDate.required = true;

    }

});
