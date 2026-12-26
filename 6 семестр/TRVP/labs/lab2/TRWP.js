const URL = '/api/Save-JSON'; 

const display = (data) => {
    document.getElementById('result').innerText = JSON.stringify(data, null, 2);
};

const getInputs = () => ({
    op: document.getElementById('op').value,
    x: parseInt(document.getElementById('x').value),
    y: parseInt(document.getElementById('y').value)
});

async function handleGet() {
    try {
        const response = await fetch(URL);
        const data = await response.json();
        display(data);
    } catch (err) { display({ error: err.message }); }
}

async function handlePost() {
    try {
        const response = await fetch(URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(getInputs())
        });
        const data = await response.json();
        display(data);
    } catch (err) { display({ error: err.message }); }
}

async function handlePut() {
    try {
        const response = await fetch(URL, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(getInputs())
        });
        const data = await response.json();
        display(data);
    } catch (err) { display({ error: err.message }); }
}

async function handleDelete() {
    try {
        const response = await fetch(URL, { method: 'DELETE' });
        const data = await response.json();
        display(data);
    } catch (err) { display({ error: err.message }); }
}