package com.example.dreamphase

import android.Manifest
import android.annotation.SuppressLint
import android.content.Intent
import android.content.pm.PackageManager
import android.location.Geocoder
import android.location.Location
import android.location.LocationManager
import android.os.Bundle
import android.provider.AlarmClock
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.TextView
import android.widget.Toast
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat
import androidx.lifecycle.lifecycleScope
import androidx.recyclerview.widget.LinearLayoutManager
import com.example.dreamphase.databinding.ActivityMainBinding
import com.google.android.material.dialog.MaterialAlertDialogBuilder
import com.google.android.material.slider.Slider
import com.google.android.material.timepicker.MaterialTimePicker
import com.google.android.material.timepicker.TimeFormat
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.time.Duration
import java.time.LocalTime
import java.time.format.DateTimeFormatter
import java.util.Locale
import kotlin.math.abs

class MainActivity : AppCompatActivity() {

    private lateinit var binding: ActivityMainBinding
    private lateinit var adapter: SleepAdapter
    private val weatherRepo = WeatherRepository()

    private var fallAsleepMinutes = 15
    private var currentCity = "Чернівці"
    private var sunriseTime: LocalTime? = null
    private var isSleepNowMode = true
    private var selectedWakeTime: LocalTime = LocalTime.of(7, 30)

    private val timeFormatter = DateTimeFormatter.ofPattern("HH:mm")

    private val locationPermissionLauncher =
        registerForActivityResult(ActivityResultContracts.RequestMultiplePermissions()) { permissions ->
            val granted = permissions[Manifest.permission.ACCESS_FINE_LOCATION] == true ||
                    permissions[Manifest.permission.ACCESS_COARSE_LOCATION] == true
            if (granted) {
                fetchLocationAndWeather()
            } else {
                Toast.makeText(this, "Дозвіл на геолокацію відхилено", Toast.LENGTH_SHORT).show()
            }
        }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)

        loadPreferences()
        setupRecyclerView()
        setupListeners()

        binding.btnChangeCity.text = currentCity
        recalculateCycles()
        loadWeatherForCity(currentCity)
    }

    private fun loadPreferences() {
        val prefs = getSharedPreferences("dream_phase_prefs", MODE_PRIVATE)
        currentCity = prefs.getString("city", "Чернівці") ?: "Чернівці"
        fallAsleepMinutes = prefs.getInt("fall_asleep", 15)
        when (fallAsleepMinutes) {
            10 -> binding.chip10.isChecked = true
            15 -> binding.chip15.isChecked = true
            25 -> binding.chip25.isChecked = true
            else -> {
                binding.chipCustom.text = "$fallAsleepMinutes хв"
                binding.chipCustom.isChecked = true
            }
        }
    }

    private fun savePreferences() {
        getSharedPreferences("dream_phase_prefs", MODE_PRIVATE)
            .edit()
            .putString("city", currentCity)
            .putInt("fall_asleep", fallAsleepMinutes)
            .apply()
    }

    private fun setupRecyclerView() {
        adapter = SleepAdapter(emptyList()) { option ->
            setSystemAlarm(option)
        }
        binding.rvCycles.layoutManager = LinearLayoutManager(this)
        binding.rvCycles.adapter = adapter
    }

    private fun setupListeners() {
        binding.chip10.setOnClickListener {
            fallAsleepMinutes = 10
            binding.chipCustom.text = "Свій..."
            savePreferences()
            recalculateCycles()
        }

        binding.chip15.setOnClickListener {
            fallAsleepMinutes = 15
            binding.chipCustom.text = "Свій..."
            savePreferences()
            recalculateCycles()
        }

        binding.chip25.setOnClickListener {
            fallAsleepMinutes = 25
            binding.chipCustom.text = "Свій..."
            savePreferences()
            recalculateCycles()
        }

        binding.chipCustom.setOnClickListener {
            showCustomFallAsleepDialog()
        }

        binding.btnSleepNow.setOnClickListener {
            isSleepNowMode = true
            recalculateCycles()
        }

        binding.btnWakeAt.setOnClickListener {
            val picker = MaterialTimePicker.Builder()
                .setTimeFormat(TimeFormat.CLOCK_24H)
                .setHour(selectedWakeTime.hour)
                .setMinute(selectedWakeTime.minute)
                .setTitleText("О котрій хочеш прокинутися?")
                .build()

            picker.addOnPositiveButtonClickListener {
                selectedWakeTime = LocalTime.of(picker.hour, picker.minute)
                isSleepNowMode = false
                recalculateCycles()
            }
            picker.show(supportFragmentManager, "WAKE_TIME_PICKER")
        }

        binding.btnChangeCity.setOnClickListener {
            showCityDialog()
        }
    }

    private fun showCustomFallAsleepDialog() {
        var tempMinutes = fallAsleepMinutes.coerceIn(1, 90)

        val container = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(56, 36, 56, 16)
        }

        val valueLabel = TextView(this).apply {
            text = "$tempMinutes хв"
            textSize = 22f
        }

        val slider = Slider(this).apply {
            valueFrom = 1f
            valueTo = 90f
            stepSize = 1f
            value = tempMinutes.toFloat()
            addOnChangeListener { _, value, _ ->
                tempMinutes = value.toInt()
                valueLabel.text = "$tempMinutes хв"
            }
        }

        container.addView(valueLabel)
        container.addView(slider)

        MaterialAlertDialogBuilder(this)
            .setTitle("Свій час на засинання")
            .setView(container)
            .setPositiveButton("Застосувати") { _, _ ->
                fallAsleepMinutes = tempMinutes
                binding.chipCustom.text = "$fallAsleepMinutes хв"
                binding.chipCustom.isChecked = true
                savePreferences()
                recalculateCycles()
            }
            .setNegativeButton("Скасувати") { _, _ ->
                when (fallAsleepMinutes) {
                    10 -> binding.chip10.isChecked = true
                    15 -> binding.chip15.isChecked = true
                    25 -> binding.chip25.isChecked = true
                    else -> binding.chipCustom.isChecked = true
                }
            }
            .show()
    }

    private fun showCityDialog() {
        val input = EditText(this).apply {
            hint = "Місто або село (напр. Кіцмань, Львів)"
            setText(if (currentCity.startsWith("GPS")) "" else currentCity)
            setPadding(48, 32, 48, 32)
        }

        MaterialAlertDialogBuilder(this)
            .setTitle("Населений пункт або GPS")
            .setMessage("Введи назву міста/села або визнач координати через GPS телефона:")
            .setView(input)
            .setPositiveButton("Знайти") { _, _ ->
                val newCity = input.text.toString().trim()
                if (newCity.isNotEmpty()) {
                    currentCity = newCity
                    binding.btnChangeCity.text = currentCity
                    savePreferences()
                    loadWeatherForCity(currentCity)
                }
            }
            .setNeutralButton("📍 По GPS") { _, _ ->
                requestGpsLocation()
            }
            .setNegativeButton("Скасувати", null)
            .show()
    }

    private fun requestGpsLocation() {
        val hasFine = ContextCompat.checkSelfPermission(
            this, Manifest.permission.ACCESS_FINE_LOCATION
        ) == PackageManager.PERMISSION_GRANTED
        val hasCoarse = ContextCompat.checkSelfPermission(
            this, Manifest.permission.ACCESS_COARSE_LOCATION
        ) == PackageManager.PERMISSION_GRANTED

        if (hasFine || hasCoarse) {
            fetchLocationAndWeather()
        } else {
            locationPermissionLauncher.launch(
                arrayOf(
                    Manifest.permission.ACCESS_FINE_LOCATION,
                    Manifest.permission.ACCESS_COARSE_LOCATION
                )
            )
        }
    }

    @SuppressLint("MissingPermission")
    private fun fetchLocationAndWeather() {
        binding.tvWeatherTitle.text = "Визначення GPS-координат..."
        binding.tvWeatherInfo.text = "Отримання даних із датчика геолокації..."

        val locationManager = getSystemService(LOCATION_SERVICE) as LocationManager
        val providers = locationManager.getProviders(true)
        var bestLocation: Location? = null

        for (provider in providers) {
            val loc = locationManager.getLastKnownLocation(provider) ?: continue
            if (bestLocation == null || loc.accuracy < bestLocation.accuracy) {
                bestLocation = loc
            }
        }

        if (bestLocation == null) {
            binding.tvWeatherTitle.text = "GPS недоступний"
            binding.tvWeatherInfo.text =
                "Увімкни геолокацію (GPS) у шторці телефона або введи назву села вручну."
            return
        }

        val lat = bestLocation.latitude
        val lon = bestLocation.longitude

        lifecycleScope.launch {
            val placeName = resolvePlaceNameFromCoords(lat, lon)
            currentCity = placeName ?: "GPS"
            binding.btnChangeCity.text = currentCity
            savePreferences()

            val weather = weatherRepo.fetchByCoordinates(lat, lon, placeName)
            if (weather != null) {
                sunriseTime = weather.sunriseTime
                val sunriseStr = weather.sunriseTime?.format(timeFormatter) ?: "--:--"
                binding.tvWeatherTitle.text = "📍 ${weather.locationLabel}"
                binding.tvWeatherInfo.text =
                    "☀ Світанок: $sunriseStr  |  🌡 Вранці: ${weather.morningTemp}°C  |  💨 Вітер: ${weather.windSpeed} км/год"
                recalculateCycles()
            } else {
                binding.tvWeatherInfo.text = "Помилка завантаження погоди за GPS-координатами."
            }
        }
    }

    @Suppress("DEPRECATION")
    private suspend fun resolvePlaceNameFromCoords(lat: Double, lon: Double): String? =
        withContext(Dispatchers.IO) {
            try {
                val geocoder = Geocoder(this@MainActivity, Locale("uk", "UA"))
                val addresses = geocoder.getFromLocation(lat, lon, 1)
                if (!addresses.isNullOrEmpty()) {
                    val addr = addresses[0]
                    addr.locality ?: addr.subAdminArea ?: addr.adminArea
                } else null
            } catch (e: Exception) {
                null
            }
        }

    private fun loadWeatherForCity(city: String) {
        binding.tvWeatherTitle.text = "Пошук: $city..."
        binding.tvWeatherInfo.text = "Завантаження прогнозу з Open-Meteo API..."
        lifecycleScope.launch {
            val weather = weatherRepo.fetchMorningWeather(city)
            if (weather != null) {
                sunriseTime = weather.sunriseTime
                val sunriseStr = weather.sunriseTime?.format(timeFormatter) ?: "--:--"
                binding.tvWeatherTitle.text = "📍 ${weather.locationLabel}"
                binding.tvWeatherInfo.text =
                    "☀ Світанок: $sunriseStr  |  🌡 Вранці: ${weather.morningTemp}°C  |  💨 Вітер: ${weather.windSpeed} км/год"
                recalculateCycles()
            } else {
                binding.tvWeatherTitle.text = "Населений пункт не знайдено"
                binding.tvWeatherInfo.text =
                    "Не вдалося знайти \"$city\". Спробуй іншу назву або кнопку «📍 По GPS»."
            }
        }
    }

    private fun recalculateCycles() {
        val options = mutableListOf<SleepOption>()

        if (isSleepNowMode) {
            val now = LocalTime.now()
            val sleepStart = now.plusMinutes(fallAsleepMinutes.toLong())
            binding.tvModeDescription.text =
                "Зараз ${now.format(timeFormatter)} (+${fallAsleepMinutes} хв засинання). Прокидайся о:"

            for (cycles in 6 downTo 3) {
                val totalSleepMins = cycles * 90
                val wakeTime = sleepStart.plusMinutes(totalSleepMins.toLong())
                options.add(
                    SleepOption(
                        time = wakeTime,
                        cycles = cycles,
                        totalMinutes = totalSleepMins,
                        badgeText = getBadgeForCycles(cycles),
                        isOptimal = cycles in 5..6,
                        isNearSunrise = isCloseToSunrise(wakeTime),
                        isWakeUpTime = true
                    )
                )
            }
        } else {
            binding.tvModeDescription.text =
                "Щоб прокинутись о ${selectedWakeTime.format(timeFormatter)} бадьорим, лягай спати о:"

            for (cycles in 6 downTo 4) {
                val totalSleepMins = cycles * 90
                val bedTime = selectedWakeTime
                    .minusMinutes(totalSleepMins.toLong())
                    .minusMinutes(fallAsleepMinutes.toLong())
                options.add(
                    SleepOption(
                        time = bedTime,
                        cycles = cycles,
                        totalMinutes = totalSleepMins,
                        badgeText = getBadgeForCycles(cycles),
                        isOptimal = cycles in 5..6,
                        isNearSunrise = isCloseToSunrise(selectedWakeTime),
                        isWakeUpTime = false
                    )
                )
            }
        }

        adapter.updateList(options)
    }

    private fun getBadgeForCycles(cycles: Int): String = when (cycles) {
        6 -> "Максимум (9 год)"
        5 -> "Ідеально (7.5 год)"
        4 -> "Норма (6 год)"
        else -> "Короткий сон"
    }

    private fun isCloseToSunrise(wakeTime: LocalTime): Boolean {
        val sunrise = sunriseTime ?: return false
        val diffMinutes = abs(Duration.between(sunrise, wakeTime).toMinutes())
        return diffMinutes <= 45
    }

    private fun setSystemAlarm(option: SleepOption) {
        val label = if (option.isWakeUpTime) {
            "DreamPhase: Пробудження (${option.cycles} циклів)"
        } else {
            "DreamPhase: Час лягати спати"
        }

        val intent = Intent(AlarmClock.ACTION_SET_ALARM).apply {
            putExtra(AlarmClock.EXTRA_HOUR, option.time.hour)
            putExtra(AlarmClock.EXTRA_MINUTES, option.time.minute)
            putExtra(AlarmClock.EXTRA_MESSAGE, label)
            putExtra(AlarmClock.EXTRA_SKIP_UI, false)
        }

        if (intent.resolveActivity(packageManager) != null) {
            startActivity(intent)
        } else {
            Toast.makeText(
                this,
                "Будильник на ${option.time.format(timeFormatter)} готовий",
                Toast.LENGTH_SHORT
            ).show()
        }
    }
}