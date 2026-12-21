document.getElementById("vehicleForm").addEventListener("submit", async function(event) {

    event.preventDefault();

    const submitButton = event.submitter;

    submitButton.disabled = true;
    submitButton.textContent = "Saving...";

    const vehicleData = {
        vehicle_no: document.getElementById("vehicle_no").value.trim(),
        driver_name: document.getElementById("driver_name").value.trim(),
        employee_name: document.getElementById("employee_name").value.trim(),
        start_date: document.getElementById("start_date").value,
        end_date: document.getElementById("end_date").value || null
    };

    try {

        const response = await fetch(TABLE_URL, {
            method: "POST",
            headers: SUPABASE_HEADERS,
            body: JSON.stringify(vehicleData)
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText);
        }

        alert("Vehicle details inserted successfully!");

        document.getElementById("vehicleForm").reset();

    } catch (error) {

        console.error("Supabase Error:", error);
        alert("Insertion Failed: " + error.message);

    } finally {

        submitButton.disabled = false;
        submitButton.textContent = "Submit";

    }

});
