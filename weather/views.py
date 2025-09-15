import requests
from django.shortcuts import render
from django.http import JsonResponse
from django.conf import settings
from django.contrib import messages
from .models import WeatherSearch

def index(request):
    recent_searches = WeatherSearch.objects.all()[:5]
    return render(request, 'weather/index.html', {'recent_searches': recent_searches})

def get_weather(request):
    if request.method == 'POST':
        city = request.POST.get('city')
        
        if not city:
            return JsonResponse({'error': 'City name is required'}, status=400)
        
        try:
            # OpenWeatherMap API call
            api_key = settings.OPENWEATHER_API_KEY
            url = f'http://api.openweathermap.org/data/2.5/weather'
            params = {
                'q': city,
                'appid': api_key,
                'units': 'metric'
            }
            
            response = requests.get(url, params=params, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                
                # Save search to database
                WeatherSearch.objects.create(city=city)
                
                weather_data = {
                    'city': data['name'],
                    'country': data['sys']['country'],
                    'temperature': round(data['main']['temp']),
                    'description': data['weather'][0]['description'].title(),
                    'icon': data['weather'][0]['icon'],
                    'humidity': data['main']['humidity'],
                    'pressure': data['main']['pressure'],
                    'wind_speed': data['wind']['speed'],
                    'feels_like': round(data['main']['feels_like']),
                }
                
                return JsonResponse({'success': True, 'data': weather_data})
            
            elif response.status_code == 404:
                return JsonResponse({'error': 'City not found'}, status=404)
            else:
                return JsonResponse({'error': 'Unable to fetch weather data'}, status=500)
                
        except requests.exceptions.Timeout:
            return JsonResponse({'error': 'Request timeout. Please try again.'}, status=500)
        except requests.exceptions.RequestException:
            return JsonResponse({'error': 'Network error. Please check your connection.'}, status=500)
        except Exception as e:
            return JsonResponse({'error': 'Something went wrong. Please try again.'}, status=500)
    
    return JsonResponse({'error': 'Invalid request method'}, status=405)