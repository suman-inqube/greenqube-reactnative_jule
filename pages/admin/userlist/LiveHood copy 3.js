
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  ActivityIndicator,
  Alert,
  ScrollView,
} from 'react-native';

import axios from 'axios';
import { launchImageLibrary } from 'react-native-image-picker';
import {axiosPost} from '../../utils/api'; // Import the axiosPost function
import { ROUTES } from '../../utils/Routes';

const API_URL =
  'http://134.209.155.11:4003/landRoute/addPlotImgs';

// API configuration
const AUTH_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjNiMTIwNGZhLTczN2MtNGNlYi05MTU4LTlmODNiYWIyMzk3OCIsImlhdCI6MTc5NjcyODEwOCwiZXhwIjoxNzk3OTM3NzA4fQ.tM_edoeb7yWKncgyjW42rq73U00aPtyBAvKiqbn9vSM';

const INFORMATION =
  'birbhum_gs_vpa_64507,1,e449d332-58fc-4a7e-b333-f532857bfea0';

const USER_ID = 'e449d332-58fc-4a7e-b333-f532857bfea0';

const REL_ID = 'c7cfa647-695d-49ab-b188-04cba8be8737';

const App = () => {
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState(null);

  // Select image from gallery
  const selectImage = async () => {
    try {
      const result = await launchImageLibrary({
        mediaType: 'photo',
        selectionLimit: 1,
        quality: 0.8,
      });

      if (result.didCancel) {
        return;
      }

      if (result.errorCode) {
        Alert.alert('Error', result.errorMessage || 'Image selection failed');
        return;
      }

      if (result.assets && result.assets.length > 0) {
        setImage(result.assets[0]);
        setResponse(null);
      }
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  // Upload image to API
  const uploadImage = async () => {
    if (!image?.uri) {
      Alert.alert('Validation', 'Please select a plot image');
      return;
    }

    try {
      setLoading(true);
      setResponse(null);

      const formData = new FormData();

      formData.append('plot_image', {
        uri: image.uri,
        type: image.type || 'image/jpeg',
        name: image.fileName || `plot_${Date.now()}.jpg`,
      });

      formData.append('rel_id', REL_ID);
      formData.append('user_id', USER_ID);

      const apiResponse = await axiosPost(
        ROUTES.POST.ADD_PLOTI_MGS,
        formData,


        AUTH_TOKEN,
        false,
        {
          information: INFORMATION,
        },
      );

      console.log('UPLOAD SUCCESS:', apiResponse);

      setResponse(apiResponse?.data || apiResponse);

      Alert.alert('Success', 'Plot image uploaded successfully!');
    } catch (error) {
      console.log(
        'UPLOAD ERROR:',
        error?.response?.data || error?.message,
      );

      Alert.alert(
        'Upload Failed',
        JSON.stringify(error?.response?.data || error?.message),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Plot Image Upload</Text>

      <Text style={styles.subtitle}>
        Select your plot image and upload it to the server.
      </Text>

      <TouchableOpacity
        style={styles.selectButton}
        onPress={selectImage}
        disabled={loading}>
        <Text style={styles.buttonText}>
          {image ? 'Change Image' : 'Select Plot Image'}
        </Text>
      </TouchableOpacity>

      {image && (
        <View style={styles.previewContainer}>
          <Image
            source={{ uri: image.uri }}
            style={styles.preview}
            resizeMode="contain"
          />

          <Text style={styles.fileName}>
            {image.fileName || 'Selected image'}
          </Text>

          <Text style={styles.fileSize}>
            {image.fileSize
              ? `${(image.fileSize / 1024).toFixed(2)} KB`
              : ''}
          </Text>
        </View>
      )}

      <TouchableOpacity
        style={[
          styles.uploadButton,
          (!image || loading) && styles.disabledButton,
        ]}
        onPress={uploadImage}
        disabled={!image || loading}>
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Upload Plot Image</Text>
        )}
      </TouchableOpacity>

      {response && (
        <View style={styles.responseContainer}>
          <Text style={styles.responseTitle}>API Response</Text>
          <Text style={styles.responseText}>
            {JSON.stringify(response, null, 2)}
          </Text>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: '#F5F7FA',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#172B4D',
    marginTop: 30,
  },
  subtitle: {
    fontSize: 14,
    color: '#667085',
    marginTop: 8,
    marginBottom: 25,
  },
  selectButton: {
    backgroundColor: '#E8F5E9',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  uploadButton: {
    backgroundColor: '#168344',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },
  disabledButton: {
    opacity: 0.5,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  previewContainer: {
    marginTop: 25,
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    alignItems: 'center',
  },
  preview: {
    width: '100%',
    height: 260,
    borderRadius: 8,
  },
  fileName: {
    marginTop: 12,
    fontSize: 14,
    color: '#344054',
  },
  fileSize: {
    marginTop: 5,
    color: '#667085',
  },
  responseContainer: {
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 10,
    marginTop: 25,
  },
  responseTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#168344',
  },
  responseText: {
    color: '#344054',
    fontSize: 12,
  },
});

export default App;
