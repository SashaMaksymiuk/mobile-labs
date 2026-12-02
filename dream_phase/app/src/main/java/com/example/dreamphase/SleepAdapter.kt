package com.example.dreamphase

import android.graphics.Color
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.recyclerview.widget.RecyclerView
import com.example.dreamphase.databinding.ItemSleepCycleBinding
import java.time.format.DateTimeFormatter

class SleepAdapter(
    private var items: List<SleepOption>,
    private val onSetAlarmClick: (SleepOption) -> Unit
) : RecyclerView.Adapter<SleepAdapter.SleepViewHolder>() {

    private val timeFormatter = DateTimeFormatter.ofPattern("HH:mm")

    inner class SleepViewHolder(val binding: ItemSleepCycleBinding) :
        RecyclerView.ViewHolder(binding.root)

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): SleepViewHolder {
        val binding = ItemSleepCycleBinding.inflate(
            LayoutInflater.from(parent.context),
            parent,
            false
        )
        return SleepViewHolder(binding)
    }

    override fun onBindViewHolder(holder: SleepViewHolder, position: Int) {
        val item = items[position]
        val hours = item.totalMinutes / 60
        val mins = item.totalMinutes % 60

        holder.binding.apply {
            tvTime.text = item.time.format(timeFormatter)
            tvBadge.text = item.badgeText
            tvDetails.text = "${item.cycles} циклів сну • ${hours} год ${mins} хв"

            if (item.isOptimal) {
                cardCycle.strokeColor = Color.parseColor("#6366F1")
                cardCycle.strokeWidth = 3
                tvBadge.setBackgroundColor(Color.parseColor("#312E81"))
                tvBadge.setTextColor(Color.parseColor("#C7D2FE"))
            } else {
                cardCycle.strokeColor = Color.parseColor("#334155")
                cardCycle.strokeWidth = 1
                tvBadge.setBackgroundColor(Color.parseColor("#334155"))
                tvBadge.setTextColor(Color.parseColor("#CBD5E1"))
            }

            if (item.isNearSunrise) {
                tvSunriseHint.visibility = View.VISIBLE
            } else {
                tvSunriseHint.visibility = View.GONE
            }

            btnSetAlarm.text = if (item.isWakeUpTime) "Будильник" else "Нагадати"
            btnSetAlarm.setOnClickListener { onSetAlarmClick(item) }
        }
    }

    override fun getItemCount(): Int = items.size

    fun updateList(newItems: List<SleepOption>) {
        items = newItems
        notifyDataSetChanged()
    }
}