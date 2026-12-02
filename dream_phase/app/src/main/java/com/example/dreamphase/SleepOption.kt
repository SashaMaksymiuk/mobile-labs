package com.example.dreamphase

import java.time.LocalTime

data class SleepOption(
    val time: LocalTime,
    val cycles: Int,
    val totalMinutes: Int,
    val badgeText: String,
    val isOptimal: Boolean,
    val isNearSunrise: Boolean = false,
    val isWakeUpTime: Boolean
)