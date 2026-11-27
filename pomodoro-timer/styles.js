import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#181824',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 45,
    paddingBottom: 75,
    paddingHorizontal: 20,
  },
  topBar: {
    alignItems: 'center',
  },
  appTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#F4F4F9',
    marginBottom: 8,
  },
  sessionCounter: {
    fontSize: 15,
    color: '#A0A0B8',
  },
  tabsRow: {
    flexDirection: 'row',
    backgroundColor: '#252536',
    borderRadius: 25,
    padding: 4,
  },
  tab: {
    paddingVertical: 10,
    paddingHorizontal: 28,
    borderRadius: 22,
  },
  activeWorkTab: {
    backgroundColor: '#FF6B35',
  },
  activeRestTab: {
    backgroundColor: '#2EC4B6',
  },
  tabText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  circleTimer: {
    width: 230,
    height: 230,
    borderRadius: 115,
    borderWidth: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#202030',
  },
  workBorder: {
    borderColor: '#FF6B35',
  },
  restBorder: {
    borderColor: '#2EC4B6',
  },
  digits: {
    fontSize: 52,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  subStatus: {
    fontSize: 14,
    color: '#A0A0B8',
    marginTop: 6,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 16,
  },
  mainBtn: {
    paddingVertical: 14,
    paddingHorizontal: 36,
    borderRadius: 14,
  },
  workBtnBg: {
    backgroundColor: '#FF6B35',
  },
  restBtnBg: {
    backgroundColor: '#2EC4B6',
  },
  resetBtn: {
    paddingVertical: 14,
    paddingHorizontal: 26,
    borderRadius: 14,
    backgroundColor: '#2B2B3D',
  },
  btnLabel: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
  },
  settingsCard: {
    width: '100%',
    backgroundColor: '#252536',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderWidth: 1,
    borderColor: '#3A3A52',
  },
  settingBlock: {
    alignItems: 'center',
  },
  settingTitle: {
    color: '#D0D0E0',
    fontSize: 14,
    marginBottom: 6,
  },
  previewBox: {
    backgroundColor: '#181824',
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#3A3A52',
  },
  previewText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingTop: 90,
    paddingHorizontal: 20,
  },
  modalCard: {
    width: '100%',
    backgroundColor: '#252536',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#3A3A52',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 20,
  },
  modalInputsRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 25,
  },
  inputsLine: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeField: {
    backgroundColor: '#181824',
    color: '#FFFFFF',
    width: 52,
    height: 44,
    borderRadius: 8,
    textAlign: 'center',
    fontSize: 17,
    borderWidth: 1,
    borderColor: '#FF6B35',
  },
  separator: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginHorizontal: 5,
  },
  modalSaveBtn: {
    backgroundColor: '#FF6B35',
    paddingVertical: 12,
    paddingHorizontal: 40,
    borderRadius: 12,
  },
});