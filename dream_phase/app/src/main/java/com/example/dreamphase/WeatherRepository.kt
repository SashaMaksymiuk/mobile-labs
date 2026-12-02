package com.example.dreamphase

import com.google.gson.JsonParser
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.OkHttpClient
import okhttp3.Request
import java.net.URLEncoder
import java.time.LocalTime
import java.util.Locale

data class MorningWeather(
    val locationLabel: String,
    val sunriseTime: LocalTime?,
    val morningTemp: Double,
    val windSpeed: Double
)

class WeatherRepository {
    private val client = OkHttpClient()

    suspend fun fetchMorningWeather(city: String): MorningWeather? = withContext(Dispatchers.IO) {
        try {
            val encodedCity = URLEncoder.encode(city, "UTF-8")
            val geoUrl =
                "https://geocoding-api.open-meteo.com/v1/search?name=$encodedCity&count=1&language=uk&format=json"
            val geoReq = Request.Builder().url(geoUrl).build()
            val geoBody = client.newCall(geoReq).execute().body?.string() ?: return@withContext null

            val geoJson = JsonParser.parseString(geoBody).asJsonObject
            val results = geoJson.getAsJsonArray("results") ?: return@withContext null
            if (results.size() == 0) return@withContext null

            val firstCity = results[0].asJsonObject
            val resolvedName = firstCity.get("name").asString
            val admin1 = firstCity.get("admin1")?.asString
            val country = firstCity.get("country")?.asString
            val lat = firstCity.get("latitude").asDouble
            val lon = firstCity.get("longitude").asDouble

            val fullLabel = listOfNotNull(resolvedName, admin1, country).joinToString(", ")
            fetchByCoordinates(lat, lon, fullLabel)
        } catch (e: Exception) {
            e.printStackTrace()
            null
        }
    }

    suspend fun fetchByCoordinates(
        lat: Double,
        lon: Double,
        customLabel: String? = null
    ): MorningWeather? = withContext(Dispatchers.IO) {
        try {
            val weatherUrl =
                "https://api.open-meteo.com/v1/forecast?latitude=$lat&longitude=$lon" +
                        "&daily=sunrise&hourly=temperature_2m,wind_speed_10m&timezone=auto&forecast_days=2"
            val weatherReq = Request.Builder().url(weatherUrl).build()
            val weatherBody =
                client.newCall(weatherReq).execute().body?.string() ?: return@withContext null

            val weatherJson = JsonParser.parseString(weatherBody).asJsonObject
            val daily = weatherJson.getAsJsonObject("daily")
            val sunrises = daily.getAsJsonArray("sunrise")
            val sunriseRaw = if (sunrises.size() > 1) sunrises[1].asString else sunrises[0].asString
            val sunriseTime = LocalTime.parse(sunriseRaw.substringAfter("T"))

            val hourly = weatherJson.getAsJsonObject("hourly")
            val temps = hourly.getAsJsonArray("temperature_2m")
            val winds = hourly.getAsJsonArray("wind_speed_10m")

            val morningIndex = if (temps.size() > 31) 31 else 7
            val morningTemp = temps[morningIndex].asDouble
            val windSpeed = winds[morningIndex].asDouble

            val label = customLabel ?: String.format(Locale.US, "GPS (%.2f, %.2f)", lat, lon)

            MorningWeather(
                locationLabel = label,
                sunriseTime = sunriseTime,
                morningTemp = morningTemp,
                windSpeed = windSpeed
            )
        } catch (e: Exception) {
            e.printStackTrace()
            null
        }
    }
}