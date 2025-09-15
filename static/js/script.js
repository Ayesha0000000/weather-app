document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('weather-form');
    const cityInput = document.getElementById('city-input');
    const loading = document.getElementById('loading');
    const errorMessage = document.getElementById('error-message');
    const weatherResult = document.getElementById('weather-result');

    form.addEventListener('submit', function(e) {
        e.preventDefault();
        const city = cityInput.value.trim();
        
        if (!city) {
            showError('Please enter a city name');
            return;
        }
        
        getWeather(city);
    });

    function getWeather(city) {
        hideAll();
        loading.classList.remove('hidden');
        
        const formData = new FormData();
        formData.append('city', city);
        formData.append('csrfmiddlewaretoken', document.querySelector('[name=csrfmiddlewaretoken]').value);
        
        fetch('/get-weather/', {
            method: 'POST',
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            hideAll();
            
            if (data.success) {
                displayWeather(data.data);
            } else {
                showError(data.error || 'Something went wrong');
            }
        })
        .catch(error => {
            hideAll();
            showError('Network error. Please try again.');
        });
    }
    
    function displayWeather(data) {
        document.getElementById('city-name').textContent = `${data.city}, ${data.country}`;
        document.getElementById('weather-icon').src = `https://openweathermap.org/img/wn/${data.icon}@2x.png`;
        document.getElementById('temp').textContent = data.temperature;
        document.getElementById('description').textContent = data.description;
        document.getElementById('feels-like').textContent = data.feels_like;
        document.getElementById('humidity').textContent = data.humidity;
        document.getElementById('pressure').textContent = data.pressure;
        document.getElementById('wind-speed').textContent = data.wind_speed;
        
        weatherResult.classList.remove('hidden');
        weatherResult.classList.add('animate__animated', 'animate__fadeInUp');
    }
    
    function showError(message) {
        document.getElementById('error-text').textContent = message;
        errorMessage.classList.remove('hidden');
        errorMessage.classList.add('animate__animated', 'animate__shakeX');
    }
    
    function hideAll() {
        loading.classList.add('hidden');
        errorMessage.classList.add('hidden');
        weatherResult.classList.add('hidden');
    }
});

function searchCity(city) {
    document.getElementById('city-input').value = city;
    document.getElementById('weather-form').dispatchEvent(new Event('submit'));
}