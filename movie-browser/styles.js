import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 12,
  },
  searchRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 44,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
  },
  searchButton: {
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 18,
    borderRadius: 8,
    marginLeft: 8,
  },
  searchButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  resultsCount: {
    color: '#666',
    fontSize: 13,
    marginBottom: 8,
  },
  rowItem: {
    flexDirection: 'row',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  posterSmall: {
    width: 65,
    height: 95,
    borderRadius: 4,
    backgroundColor: '#eee',
  },
  itemTextContainer: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#222',
    marginBottom: 4,
  },
  itemSub: {
    fontSize: 14,
    color: '#666',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  helperText: {
    fontSize: 16,
    color: '#888',
    textAlign: 'center',
  },
  detailsContainer: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
  },
  topSection: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  posterLarge: {
    width: 130,
    height: 195,
    borderRadius: 8,
    backgroundColor: '#eee',
  },
  headerInfo: {
    flex: 1,
    marginLeft: 14,
  },
  mainTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111',
    marginBottom: 6,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  rating: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 4,
  },
  grayText: {
    fontSize: 14,
    color: '#555',
    marginBottom: 4,
  },
  heading: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111',
    marginTop: 12,
    marginBottom: 4,
  },
  paragraph: {
    fontSize: 15,
    color: '#333',
    lineHeight: 21,
  },
});