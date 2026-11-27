import React, { useState, useEffect } from 'react';
import {
  Text,
  View,
  TouchableOpacity,
  TextInput,
  Modal,
} from 'react-native';
import { vibrate } from './utils';
import { styles } from './styles';

export default function App() {
  const [studyMin, setStudyMin] = useState('25');
  const [studySec, setStudySec] = useState('0');
  const [restMin, setRestMin] = useState('5');
  const [restSec, setRestSec] = useState('0');

  const [isStudy, setIsStudy] = useState(true);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [active, setActive] = useState(false);
  const [completedCycles, setCompletedCycles] = useState(0);
  const [modalVisible, setModalVisible] = useState(false);

  const calcSeconds = (m, s) => (Number(m) || 0) * 60 + (Number(s) || 0);

  useEffect(() => {
    if (!active) return;

    const id = setInterval(() => {
      setTimeLeft((current) => {
        if (current <= 1) {
          vibrate();
          if (isStudy) {
            setCompletedCycles((c) => c + 1);
            setIsStudy(false);
            return calcSeconds(restMin, restSec) || 5 * 60;
          } else {
            setIsStudy(true);
            return calcSeconds(studyMin, studySec) || 25 * 60;
          }
        }
        return current - 1;
      });
    }, 1000);

    return () => clearInterval(id);
  }, [active, isStudy, studyMin, studySec, restMin, restSec]);

  const displayTime = () => {
    const m = Math.floor(timeLeft / 60);
    const s = timeLeft % 60;
    return `${m < 10 ? '0' + m : m}:${s < 10 ? '0' + s : s}`;
  };

  const resetTimer = () => {
    setActive(false);
    setTimeLeft(
      isStudy ? calcSeconds(studyMin, studySec) : calcSeconds(restMin, restSec)
    );
  };

  const selectTab = (studyMode) => {
    setActive(false);
    setIsStudy(studyMode);
    setTimeLeft(
      studyMode ? calcSeconds(studyMin, studySec) : calcSeconds(restMin, restSec)
    );
  };

  const updateStudy = (m, s) => {
    setStudyMin(m);
    setStudySec(s);
    if (!active && isStudy) {
      setTimeLeft(calcSeconds(m, s));
    }
  };

  const updateRest = (m, s) => {
    setRestMin(m);
    setRestSec(s);
    if (!active && !isStudy) {
      setTimeLeft(calcSeconds(m, s));
    }
  };

  return (
    <View style={styles.screen}>
      <View style={styles.topBar}>
        <Text style={styles.appTitle}>Focus Timer</Text>
        <Text style={styles.sessionCounter}>
          Завершено сесій: {completedCycles}
        </Text>
      </View>

      <View style={styles.tabsRow}>
        <TouchableOpacity
          style={[styles.tab, isStudy && styles.activeWorkTab]}
          onPress={() => selectTab(true)}
        >
          <Text style={styles.tabText}>Робота</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, !isStudy && styles.activeRestTab]}
          onPress={() => selectTab(false)}
        >
          <Text style={styles.tabText}>Перерва</Text>
        </TouchableOpacity>
      </View>

      <View
        style={[
          styles.circleTimer,
          isStudy ? styles.workBorder : styles.restBorder,
        ]}
      >
        <Text style={styles.digits}>{displayTime()}</Text>
        <Text style={styles.subStatus}>
          {isStudy ? 'Фокус' : 'Відпочинок'}
        </Text>
      </View>

      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={[
            styles.mainBtn,
            isStudy ? styles.workBtnBg : styles.restBtnBg,
          ]}
          onPress={() => setActive(!active)}
        >
          <Text style={styles.btnLabel}>{active ? 'Пауза' : 'Старт'}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.resetBtn} onPress={resetTimer}>
          <Text style={styles.btnLabel}>Скинути</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={styles.settingsCard}
        onPress={() => setModalVisible(true)}
      >
        <View style={styles.settingBlock}>
          <Text style={styles.settingTitle}>Робота (хв : сек)</Text>
          <View style={styles.previewBox}>
            <Text style={styles.previewText}>
              {studyMin || '0'} : {studySec || '0'}
            </Text>
          </View>
        </View>

        <View style={styles.settingBlock}>
          <Text style={styles.settingTitle}>Перерва (хв : сек)</Text>
          <View style={styles.previewBox}>
            <Text style={styles.previewText}>
              {restMin || '0'} : {restSec || '0'}
            </Text>
          </View>
        </View>
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Налаштування часу</Text>

            <View style={styles.modalInputsRow}>
              <View style={styles.settingBlock}>
                <Text style={styles.settingTitle}>Робота (хв : сек)</Text>
                <View style={styles.inputsLine}>
                  <TextInput
                    style={styles.timeField}
                    keyboardType="numeric"
                    value={studyMin}
                    onChangeText={(v) => updateStudy(v, studySec)}
                    autoFocus={true}
                  />
                  <Text style={styles.separator}>:</Text>
                  <TextInput
                    style={styles.timeField}
                    keyboardType="numeric"
                    value={studySec}
                    onChangeText={(v) => updateStudy(studyMin, v)}
                  />
                </View>
              </View>

              <View style={styles.settingBlock}>
                <Text style={styles.settingTitle}>Перерва (хв : сек)</Text>
                <View style={styles.inputsLine}>
                  <TextInput
                    style={styles.timeField}
                    keyboardType="numeric"
                    value={restMin}
                    onChangeText={(v) => updateRest(v, restSec)}
                  />
                  <Text style={styles.separator}>:</Text>
                  <TextInput
                    style={styles.timeField}
                    keyboardType="numeric"
                    value={restSec}
                    onChangeText={(v) => updateRest(restMin, v)}
                  />
                </View>
              </View>
            </View>

            <TouchableOpacity
              style={styles.modalSaveBtn}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.btnLabel}>Готово</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}